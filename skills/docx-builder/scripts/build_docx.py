"""Build an Open XML DOCX from a Markdown draft.

Supports a front-matter block (theme, cover page, page numbers, header, table of
contents, page size, logo), headings, paragraphs, inline bold/italic/code,
bullets, numbered items, callouts, pipe tables, rules, page breaks and PNG
figures. Uses only the Python standard library.
"""

from __future__ import annotations

import argparse
import json
import re
import struct
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from xml.sax.saxutils import escape

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
EMU_PER_PIXEL_AT_96_DPI = 9525
EMU_PER_TWIP = 635
FIGURE_MARKER = re.compile(r"^Figure\s+(\d+)\.")
NUMBERED_ITEM = re.compile(r"^(\d{1,3})[.)]\s+(.*)$")
TABLE_SEPARATOR = re.compile(r"^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$")
INLINE_TOKEN = re.compile(r"(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)")
PAGE_BREAK = "[pagebreak]"

PAGE_SIZES = {"letter": (12240, 15840), "a4": (11906, 16838)}
MARGIN = {"top": 1100, "right": 1200, "bottom": 1100, "left": 1200}

# Every theme defines the same keys. Colors are RRGGBB without '#'.
THEMES = {
    "plain": {
        "heading_font": "Calibri", "body_font": "Calibri", "heading_bold": True,
        "accent": "000000", "accent_light": "E5E7EB", "text": "202A31",
        "muted": "5F6B73", "heading_rule": False,
    },
    "classic": {
        "heading_font": "Cambria", "body_font": "Calibri", "heading_bold": True,
        "accent": "1F3864", "accent_light": "DCE3EF", "text": "1F2328",
        "muted": "5B6472", "heading_rule": True,
    },
    "modern": {
        "heading_font": "Calibri Light", "body_font": "Calibri", "heading_bold": False,
        "accent": "0F766E", "accent_light": "D7EFEC", "text": "1E293B",
        "muted": "64748B", "heading_rule": True,
    },
    "corporate": {
        "heading_font": "Arial", "body_font": "Arial", "heading_bold": True,
        "accent": "1D4ED8", "accent_light": "DBE6FD", "text": "1F2937",
        "muted": "6B7280", "heading_rule": True,
    },
    "minimal": {
        "heading_font": "Calibri", "body_font": "Calibri", "heading_bold": True,
        "accent": "111827", "accent_light": "EEF0F3", "text": "1F2937",
        "muted": "6B7280", "heading_rule": False,
    },
    "editorial": {
        "heading_font": "Georgia", "body_font": "Calibri", "heading_bold": False,
        "accent": "C15F3C", "accent_light": "F0EEE6", "text": "141413",
        "muted": "6B6A65", "heading_rule": True,
    },
}
COVERS = ("none", "band", "sidebar", "classic", "minimal", "frame")
FRONT_MATTER_KEYS = (
    "title", "subtitle", "author", "organization", "date", "theme", "cover",
    "page_numbers", "page_number_align", "header", "toc", "toc_title",
    "page_size", "logo", "language",
)
LANGUAGE_TAG = re.compile(r"^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$")
ALIGNMENTS = ("left", "center", "right")
TRUE_VALUES = {"on", "true", "yes", "1"}
FALSE_VALUES = {"off", "false", "no", "0", ""}


# ---------------------------------------------------------------- XML helpers


def rpr(font=None, bold=False, italic=False, caps=False, color=None,
        spacing=None, size=None, shade=None) -> str:
    """Run properties in the element order required by the Open XML schema."""
    parts = []
    if font:
        parts.append(f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>')
    if bold:
        parts.append("<w:b/>")
    if italic:
        parts.append("<w:i/>")
    if caps:
        parts.append("<w:caps/>")
    if color:
        parts.append(f'<w:color w:val="{color}"/>')
    if spacing:
        parts.append(f'<w:spacing w:val="{spacing}"/>')
    if size:
        parts.append(f'<w:sz w:val="{size}"/><w:szCs w:val="{size}"/>')
    if shade:
        parts.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{shade}"/>')
    return f"<w:rPr>{''.join(parts)}</w:rPr>" if parts else ""


def run(text: str, **props) -> str:
    return f'<w:r>{rpr(**props)}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'


def inline_runs(text: str, **base) -> str:
    """Convert **bold**, *italic* and `code` spans into runs on top of base props."""
    out = []
    for part in INLINE_TOKEN.split(text):
        if not part:
            continue
        props = dict(base)
        if part.startswith("**") and part.endswith("**") and len(part) > 4:
            props["bold"] = True
            part = part[2:-2]
        elif part.startswith("`") and part.endswith("`") and len(part) > 2:
            props.update(font="Consolas", shade="F2F2F2")
            part = part[1:-1]
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            props["italic"] = True
            part = part[1:-1]
        out.append(run(part, **props))
    return "".join(out)


def ppr(style=None, keep_next=False, borders=None, shade=None, tabs=None,
        spacing=None, ind=None, jc=None, run_props="", sect="") -> str:
    """Paragraph properties in schema order. borders/tabs/spacing/ind are raw XML."""
    parts = []
    if style:
        parts.append(f'<w:pStyle w:val="{style}"/>')
    if keep_next:
        parts.append("<w:keepNext/>")
    if borders:
        parts.append(f"<w:pBdr>{borders}</w:pBdr>")
    if shade:
        parts.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{shade}"/>')
    if tabs:
        parts.append(f"<w:tabs>{tabs}</w:tabs>")
    if spacing:
        parts.append(f"<w:spacing {spacing}/>")
    if ind:
        parts.append(f"<w:ind {ind}/>")
    if jc:
        parts.append(f'<w:jc w:val="{jc}"/>')
    parts.append(run_props)
    parts.append(sect)
    body = "".join(parts)
    return f"<w:pPr>{body}</w:pPr>" if body else ""


def para(content: str = "", **props) -> str:
    return f"<w:p>{ppr(**props)}{content}</w:p>"


def border(side: str, color: str, size: int, space: int = 4) -> str:
    return f'<w:{side} w:val="single" w:sz="{size}" w:space="{space}" w:color="{color}"/>'


def field(instruction: str, cached: str, **props) -> str:
    return (
        f'<w:r>{rpr(**props)}<w:fldChar w:fldCharType="begin"/></w:r>'
        f'<w:r>{rpr(**props)}<w:instrText xml:space="preserve"> {instruction} </w:instrText></w:r>'
        f'<w:r>{rpr(**props)}<w:fldChar w:fldCharType="separate"/></w:r>'
        + run(cached, **props)
        + f'<w:r>{rpr(**props)}<w:fldChar w:fldCharType="end"/></w:r>'
    )


def page_break() -> str:
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def blend(color: str, other: str, weight: float) -> str:
    """Mix two RRGGBB colors; weight=0 returns color, weight=1 returns other."""
    a = [int(color[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(other[i:i + 2], 16) for i in (0, 2, 4)]
    return "".join(f"{round(x + (y - x) * weight):02X}" for x, y in zip(a, b))


def table_xml(widths, rows, borders="", cell_margin="", header_rows=0) -> str:
    """rows: list of (height_twips_or_None, [cell_xml, ...])."""
    total = sum(widths)
    grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in widths)
    margin = f"<w:tblCellMar>{cell_margin}</w:tblCellMar>" if cell_margin else ""
    out = [
        f'<w:tbl><w:tblPr><w:tblW w:w="{total}" w:type="dxa"/>'
        f'<w:tblInd w:w="0" w:type="dxa"/>'
        f"<w:tblBorders>{borders}</w:tblBorders>"
        f'<w:tblLayout w:type="fixed"/>{margin}'
        f'<w:tblLook w:val="0000"/></w:tblPr><w:tblGrid>{grid}</w:tblGrid>'
    ]
    for index, (height, cells) in enumerate(rows):
        tr_pr = []
        if index < header_rows:
            tr_pr.append("<w:tblHeader/>")
        if height:
            tr_pr.append(f'<w:trHeight w:val="{height}" w:hRule="exact"/>')
        else:
            tr_pr.append("<w:cantSplit/>")
        out.append(f"<w:tr><w:trPr>{''.join(tr_pr)}</w:trPr>{''.join(cells)}</w:tr>")
    out.append("</w:tbl>")
    return "".join(out)


def cell_xml(width, content, fill=None, valign="top", margins=None, borders="") -> str:
    props = [f'<w:tcW w:w="{width}" w:type="dxa"/>']
    if borders:
        props.append(f"<w:tcBorders>{borders}</w:tcBorders>")
    if fill:
        props.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>')
    if margins:
        top, right, bottom, left = margins
        props.append(
            f'<w:tcMar><w:top w:w="{top}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>'
        )
    props.append(f'<w:vAlign w:val="{valign}"/>')
    content = content or para()
    return f"<w:tc><w:tcPr>{''.join(props)}</w:tcPr>{content}</w:tc>"


NO_BORDERS = "".join(
    f'<w:{side} w:val="nil"/>' for side in ("top", "left", "bottom", "right", "insideH", "insideV")
)


# -------------------------------------------------------------- PNG / images


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if data[:8] != PNG_SIGNATURE or len(data) < 24 or data[12:16] != b"IHDR":
        raise ValueError(f"Not a valid PNG file: {path}")
    width, height = struct.unpack(">II", data[16:24])
    if width == 0 or height == 0:
        raise ValueError(f"PNG has an invalid size: {path}")
    return width, height


def image_size_emu(path: Path, max_width_emu: int, max_height_emu: int | None = None) -> tuple[int, int]:
    width, height = png_size(path)
    natural_width = width * EMU_PER_PIXEL_AT_96_DPI
    natural_height = height * EMU_PER_PIXEL_AT_96_DPI
    scale = min(1.0, max_width_emu / natural_width)
    if max_height_emu:
        scale = min(scale, max_height_emu / natural_height)
    return round(natural_width * scale), round(natural_height * scale)


def required_image(path_value: str, marker: str) -> Path:
    path = Path(path_value)
    if not path.is_file():
        raise FileNotFoundError(f"Image for {marker} does not exist: {path}")
    png_size(path)
    return path


def image_paragraph(rel_id: str, width_emu: int, height_emu: int, number: int, jc: str = "center") -> str:
    return f"""<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="{jc}"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{width_emu}" cy="{height_emu}"/><wp:docPr id="{number}" name="Picture {number}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="{number}" name="Picture {number}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="{rel_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{width_emu}" cy="{height_emu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>"""


# ------------------------------------------------------------ front matter


def split_front_matter(lines: list[str]) -> tuple[dict[str, str], list[str]]:
    if not lines or lines[0].strip() != "---":
        return {}, lines
    for end in range(1, len(lines)):
        if lines[end].strip() == "---":
            break
    else:
        raise ValueError("Front matter starts with '---' on line 1 but has no closing '---' line")

    meta: dict[str, str] = {}
    for number, raw in enumerate(lines[1:end], start=2):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        key, separator, value = line.partition(":")
        key = key.strip().lower()
        if not separator:
            raise ValueError(f"Front matter line {number} must look like 'key: value', got: {raw!r}")
        if key not in FRONT_MATTER_KEYS:
            raise ValueError(
                f"Unknown front matter key '{key}' on line {number}. Valid keys: {', '.join(FRONT_MATTER_KEYS)}"
            )
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        meta[key] = value
    return meta, lines[end + 1:]


def parse_bool(name: str, value: str) -> bool:
    lowered = value.strip().lower()
    if lowered in TRUE_VALUES:
        return True
    if lowered in FALSE_VALUES:
        return False
    raise ValueError(f"'{name}' must be on or off, got: {value!r}")


def choice(name: str, value: str, options) -> str:
    lowered = value.strip().lower()
    if lowered not in options:
        raise ValueError(f"'{name}' must be one of: {', '.join(options)}; got: {value!r}")
    return lowered


def resolve_settings(meta: dict[str, str], args: argparse.Namespace, lines: list[str]) -> dict:
    overrides = {
        "theme": args.theme, "cover": args.cover, "page_numbers": args.page_numbers,
        "page_size": args.page_size, "logo": args.logo,
    }
    for key, value in overrides.items():
        if value is not None:
            meta[key] = value
    if args.toc:
        meta["toc"] = "on"

    page_numbers = meta.get("page_numbers", "off").strip()
    if "{page}" in page_numbers:
        page_format = page_numbers
    elif page_numbers.lower() in TRUE_VALUES:
        page_format = "{page}"
    elif page_numbers.lower() in FALSE_VALUES:
        page_format = ""
    else:
        raise ValueError(
            f"'page_numbers' must be on, off, or a format containing {{page}} such as "
            f"'Page {{page}} of {{total}}'; got: {page_numbers!r}"
        )

    title = meta.get("title", "").strip()
    if not title:
        title = next((line[2:].strip() for line in lines if line.startswith("# ")), "")

    settings = {
        "theme": choice("theme", meta.get("theme", "plain"), tuple(THEMES)),
        "cover": choice("cover", meta.get("cover", "none"), COVERS),
        "page_format": page_format,
        "page_align": choice("page_number_align", meta.get("page_number_align", "center"), ALIGNMENTS),
        "page_size": choice("page_size", meta.get("page_size", "letter"), tuple(PAGE_SIZES)),
        "toc": parse_bool("toc", meta.get("toc", "off")),
        "toc_title": meta.get("toc_title", "").strip() or "Contents",
        "header": meta.get("header", "").strip(),
        "title": title,
        "subtitle": meta.get("subtitle", "").strip(),
        "author": meta.get("author", "").strip(),
        "organization": meta.get("organization", "").strip(),
        "date": meta.get("date", "").strip(),
        "logo": None,
        "language": meta.get("language", "").strip() or "en-US",
    }
    if not LANGUAGE_TAG.match(settings["language"]):
        raise ValueError(f"'language' must be a tag such as en-US, es-ES or es-AR; got: {settings['language']!r}")
    if settings["cover"] != "none" and not settings["title"]:
        raise ValueError("A cover needs a title: add 'title: ...' to the front matter or a '# ' heading")
    if meta.get("logo", "").strip():
        if settings["cover"] == "none":
            raise ValueError("'logo' is only used on the cover; set 'cover' to one of: " + ", ".join(COVERS[1:]))
        settings["logo"] = required_image(meta["logo"].strip(), "logo")
    return settings


# -------------------------------------------------------------------- covers


def cover_paragraph(rel_id: str, page_w: int, page_h: int, title: str, sect: str) -> str:
    """One 1pt paragraph holding the full-page cover PNG (behind text) and the cover section break."""
    cx, cy = page_w * EMU_PER_TWIP, page_h * EMU_PER_TWIP
    descr = escape(title, {'"': "&quot;"})
    drawing = (
        '<w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" '
        'behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>'
        '<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>'
        '<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>'
        f'<wp:extent cx="{cx}" cy="{cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>'
        f'<wp:docPr id="901" name="Cover" descr="{descr}"/><wp:cNvGraphicFramePr/>'
        '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        '<pic:nvPicPr><pic:cNvPr id="901" name="Cover"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{rel_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
        '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>'
        '</wp:anchor></w:drawing>'
    )
    tiny = '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>'
    props = ppr(spacing='w:before="0" w:after="0" w:line="20" w:lineRule="exact"', run_props=tiny, sect=sect)
    return f"<w:p>{props}<w:r>{tiny}{drawing}</w:r></w:p>"


# ---------------------------------------------------------------------- body


def split_cells(line: str) -> list[str]:
    line = line.strip().replace("\\|", "\x00")
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [cell.strip().replace("\x00", "|") for cell in line.split("|")]


def markdown_table(block: list[str], start_line: int, theme: dict, text_width: int) -> str:
    if len(block) < 2 or not TABLE_SEPARATOR.match(block[1].strip()):
        raise ValueError(
            f"Table starting at draft line {start_line} needs a separator row as its second line, e.g. |---|---|"
        )
    header = split_cells(block[0])
    columns = len(header)
    body_rows = []
    for offset, raw in enumerate(block[2:], start=start_line + 2):
        cells = split_cells(raw)
        if len(cells) > columns:
            raise ValueError(f"Table row on draft line {offset} has {len(cells)} cells but the header has {columns}")
        body_rows.append(cells + [""] * (columns - len(cells)))

    widths = [text_width // columns] * columns
    widths[-1] += text_width - sum(widths)
    zebra = blend(theme["accent_light"], "FFFFFF", 0.55)

    def cell(index, value, fill, header_cell):
        props = {"bold": True, "color": "FFFFFF"} if header_cell else {}
        content = para(inline_runs(value, **props), style="TableText")
        return cell_xml(widths[index], content, fill=fill, valign="center")

    rows = [(None, [cell(i, value, theme["accent"], True) for i, value in enumerate(header)])]
    for number, cells in enumerate(body_rows):
        fill = zebra if number % 2 else None
        rows.append((None, [cell(i, value, fill, False) for i, value in enumerate(cells)]))

    borders = (
        border("top", theme["accent"], 8, 0) + border("bottom", theme["accent"], 8, 0)
        + border("insideH", theme["accent_light"], 4, 0)
        + '<w:left w:val="nil"/><w:right w:val="nil"/><w:insideV w:val="nil"/>'
    )
    margins = (
        '<w:top w:w="70" w:type="dxa"/><w:left w:w="110" w:type="dxa"/>'
        '<w:bottom w:w="70" w:type="dxa"/><w:right w:w="110" w:type="dxa"/>'
    )
    spacer = para(spacing='w:before="0" w:after="160"')
    return table_xml(widths, rows, borders, margins, header_rows=1) + spacer


def build_body(lines, image_values, settings, theme, text_width):
    """Return (body parts, images, headings, counts). Headings feed the TOC."""
    images: list[tuple[str, Path, str]] = []
    body: list[str] = []
    headings: list[tuple[int, str, str]] = []
    counts = {"paragraphs": 0, "figures": 0, "tables": 0, "headings": 0}
    figure_index = 0
    accent = theme["accent"]
    skipped_title = False
    max_width_emu = text_width * EMU_PER_TWIP

    def heading(text, style, level):
        counts["headings"] += 1
        if not settings["toc"]:
            return para(inline_runs(text), style=style)
        bookmark = f"_Toc{len(headings) + 1:04d}"
        headings.append((level, text, bookmark))
        number = len(headings)
        return (
            f"<w:p>{ppr(style=style)}<w:bookmarkStart w:id=\"{number}\" w:name=\"{bookmark}\"/>"
            f"{inline_runs(text)}<w:bookmarkEnd w:id=\"{number}\"/></w:p>"
        )

    index = 0
    while index < len(lines):
        line = lines[index].rstrip()
        index += 1
        if not line.strip() or line.startswith("    "):
            continue

        if line.lstrip().startswith("|"):
            start = index
            block = [line]
            while index < len(lines) and lines[index].strip().startswith("|"):
                block.append(lines[index].rstrip())
                index += 1
            body.append(markdown_table(block, start, theme, text_width))
            counts["tables"] += 1
            continue

        figure_match = FIGURE_MARKER.match(line)
        numbered = NUMBERED_ITEM.match(line)
        if figure_match:
            if figure_index >= len(image_values):
                raise ValueError(
                    f"{line} has no matching --image argument; provide one --image for each figure marker"
                )
            source = required_image(image_values[figure_index], line)
            relation_id = f"rId{100 + figure_index}"
            archive_name = f"image-{figure_index + 1}.png"
            images.append((relation_id, source, archive_name))
            width, height = image_size_emu(source, max_width_emu)
            body.append(para(inline_runs(line), style="Caption"))
            body.append(image_paragraph(relation_id, width, height, figure_index + 1))
            counts["paragraphs"] += 1
            counts["figures"] += 1
            figure_index += 1
        elif line.strip() == PAGE_BREAK:
            body.append(page_break())
        elif line.strip() == "---":
            body.append(para(style="Rule"))
        elif line.startswith("# "):
            text = line[2:].strip()
            if settings["cover"] != "none" and text == settings["title"] and not skipped_title:
                skipped_title = True  # the cover already shows the title
                continue
            body.append(para(inline_runs(text), style="Title"))
            counts["paragraphs"] += 1
        elif line.startswith("### "):
            body.append(heading(line[4:].strip(), "Heading2", 2))
            counts["paragraphs"] += 1
        elif line.startswith("## "):
            body.append(heading(line[3:].strip(), "Heading1", 1))
            counts["paragraphs"] += 1
        elif line.startswith("- "):
            marker = run("•", color=accent, bold=True) + "<w:r><w:tab/></w:r>"
            body.append(para(marker + inline_runs(line[2:]), style="Bullet"))
            counts["paragraphs"] += 1
        elif numbered:
            marker = run(numbered.group(1) + ".", color=accent, bold=True) + "<w:r><w:tab/></w:r>"
            body.append(para(marker + inline_runs(numbered.group(2)), style="Numbered"))
            counts["paragraphs"] += 1
        elif line.startswith("> "):
            body.append(para(inline_runs(line[2:].strip()), style="Callout"))
            counts["paragraphs"] += 1
        else:
            body.append(para(inline_runs(line)))
            counts["paragraphs"] += 1

    if figure_index != len(image_values):
        raise ValueError(
            f"Received {len(image_values)} --image argument(s), but the draft contains {figure_index} figure marker(s)"
        )
    counts["skipped_duplicate_title"] = skipped_title
    return body, images, headings, counts


def toc_xml(headings, settings, text_width) -> str:
    """A real TOC field. Entries use PAGEREF fields so viewers can fill page numbers."""
    parts = [para(run(settings["toc_title"]), style="TOCHeading")]
    begin = (
        '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
        '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>'
        '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
    )
    end = '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
    if not headings:
        parts.append(para(begin + run("No headings found.") + end, style="TOC1"))
        return "".join(parts) + page_break()
    for position, (level, text, bookmark) in enumerate(headings):
        content = (
            (begin if position == 0 else "")
            + inline_runs(text)
            + "<w:r><w:tab/></w:r>"
            + field(f"PAGEREF {bookmark} \\h", " ")
            + (end if position == len(headings) - 1 else "")
        )
        parts.append(para(content, style=f"TOC{level}"))
    return "".join(parts) + page_break()


# ------------------------------------------------------------------- package


def section_xml(page_w, page_h, margin=None, header=False, footer=False, restart=False, cover=False) -> str:
    refs = ""
    if cover:
        # Explicit 1pt header/footer: without them Word gives the cover an empty
        # default header and footer one text line high, which pushes the
        # full-page cover table onto a second page when the margins are 0.
        refs += '<w:headerReference w:type="default" r:id="rId5"/><w:footerReference w:type="default" r:id="rId6"/>'
    if header:
        refs += '<w:headerReference w:type="default" r:id="rId3"/>'
    if footer:
        refs += '<w:footerReference w:type="default" r:id="rId4"/>'
    if margin is None:
        margins = (
            f'<w:pgMar w:top="{MARGIN["top"]}" w:right="{MARGIN["right"]}" w:bottom="{MARGIN["bottom"]}" '
            f'w:left="{MARGIN["left"]}" w:header="600" w:footer="560" w:gutter="0"/>'
        )
    else:
        margins = (
            f'<w:pgMar w:top="{margin}" w:right="{margin}" w:bottom="{margin}" w:left="{margin}" '
            'w:header="0" w:footer="0" w:gutter="0"/>'
        )
    number = '<w:pgNumType w:start="1"/>' if restart else ""
    return f'<w:sectPr>{refs}<w:pgSz w:w="{page_w}" w:h="{page_h}"/>{margins}{number}</w:sectPr>'


def document_xml(parts: list[str], final_section: str) -> str:
    namespaces = (
        'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"'
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f"<w:document {namespaces}><w:body>"
        + "".join(parts)
        + final_section
        + "</w:body></w:document>"
    )


def styles_xml(theme: dict, text_width: int, language: str = "en-US") -> str:
    t = theme
    heading_bold = "<w:b/>" if t["heading_bold"] else ""
    head_font = f'<w:rFonts w:ascii="{t["heading_font"]}" w:hAnsi="{t["heading_font"]}" w:cs="{t["heading_font"]}"/>'
    body_font = f'<w:rFonts w:ascii="{t["body_font"]}" w:hAnsi="{t["body_font"]}" w:cs="{t["body_font"]}"/>'
    title_rule = f"<w:pBdr>{border('bottom', t['accent'], 12, 8)}</w:pBdr>" if t["heading_rule"] else ""
    h1_rule = f"<w:pBdr>{border('bottom', t['accent_light'], 8, 4)}</w:pBdr>" if t["heading_rule"] else ""
    callout_fill = blend(t["accent_light"], "FFFFFF", 0.35)
    dots = f'<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="{text_width}"/></w:tabs>'

    def style(style_id, name, ppr_xml="", rpr_xml="", based="Normal", extra=""):
        based_xml = f'<w:basedOn w:val="{based}"/>' if based else ""
        return (
            f'<w:style w:type="paragraph" w:styleId="{style_id}"><w:name w:val="{name}"/>{based_xml}{extra}'
            f"<w:pPr>{ppr_xml}</w:pPr><w:rPr>{rpr_xml}</w:rPr></w:style>"
        )

    styles = [
        style("Normal", "Normal", based="", extra="<w:qFormat/>"),
        style("Title", "Title", f'<w:keepNext/>{title_rule}<w:spacing w:after="320"/>',
              f'{head_font}{heading_bold}<w:color w:val="{t["accent"]}"/><w:sz w:val="52"/><w:szCs w:val="52"/>'),
        style("Heading1", "heading 1", f'<w:keepNext/><w:keepLines/>{h1_rule}<w:spacing w:before="360" w:after="140"/><w:outlineLvl w:val="0"/>',
              f'{head_font}{heading_bold}<w:color w:val="{t["accent"]}"/><w:sz w:val="32"/><w:szCs w:val="32"/>', extra='<w:next w:val="Normal"/>'),
        style("Heading2", "heading 2", '<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/>',
              f'{head_font}{heading_bold}<w:color w:val="{t["accent"]}"/><w:sz w:val="26"/><w:szCs w:val="26"/>', extra='<w:next w:val="Normal"/>'),
        style("Bullet", "Bullet", '<w:spacing w:after="70"/><w:ind w:left="400" w:hanging="260"/>'),
        style("Numbered", "Numbered", '<w:spacing w:after="70"/><w:ind w:left="440" w:hanging="340"/>'),
        style("Callout", "Callout",
              f'<w:pBdr>{border("left", t["accent"], 24, 10)}</w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="{callout_fill}"/>'
              '<w:spacing w:before="120" w:after="200"/><w:ind w:left="240" w:right="120"/>'),
        style("Caption", "caption", '<w:keepNext/><w:spacing w:before="160" w:after="80"/><w:jc w:val="center"/>',
              f'<w:i/><w:color w:val="{t["muted"]}"/><w:sz w:val="19"/><w:szCs w:val="19"/>'),
        style("Rule", "Rule", f'<w:pBdr>{border("bottom", t["accent_light"], 8, 1)}</w:pBdr><w:spacing w:before="120" w:after="240"/>'),
        style("TableText", "Table Text", '<w:spacing w:before="0" w:after="0" w:line="252" w:lineRule="auto"/>',
              '<w:sz w:val="20"/><w:szCs w:val="20"/>'),
        style("TOCHeading", "TOC Heading", '<w:spacing w:before="0" w:after="280"/>',
              f'{head_font}{heading_bold}<w:color w:val="{t["accent"]}"/><w:sz w:val="36"/><w:szCs w:val="36"/>'),
        style("TOC1", "toc 1", f'{dots}<w:spacing w:before="120" w:after="60"/>', "<w:b/>", extra='<w:next w:val="Normal"/>'),
        style("TOC2", "toc 2", f'{dots}<w:spacing w:after="40"/><w:ind w:left="360"/>', extra='<w:next w:val="Normal"/>'),
        style("Header", "header", '<w:spacing w:after="0"/>', f'<w:color w:val="{t["muted"]}"/><w:sz w:val="18"/><w:szCs w:val="18"/>'),
        style("Footer", "footer", '<w:spacing w:after="0"/>', f'<w:color w:val="{t["muted"]}"/><w:sz w:val="18"/><w:szCs w:val="18"/>'),
    ]
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f'<w:docDefaults><w:rPrDefault><w:rPr>{body_font}<w:color w:val="{t["text"]}"/>'
        f'<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="{language}"/></w:rPr></w:rPrDefault>'
        '<w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
        + "".join(styles)
        + "</w:styles>"
    )


HF_NAMESPACES = (
    'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
)


def header_xml(text: str, theme: dict) -> str:
    content = para(run(text), style="Header", jc="right",
                   borders=border("bottom", theme["accent_light"], 6, 4)) if text else para(style="Header")
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr {HF_NAMESPACES}>{content}</w:hdr>'


def footer_xml(page_format: str, align: str, total_field: str) -> str:
    runs = []
    for part in re.split(r"(\{page\}|\{total\})", page_format):
        if part == "{page}":
            runs.append(field("PAGE", "1"))
        elif part == "{total}":
            runs.append(field(total_field, "1"))
        elif part:
            runs.append(run(part))
    content = para("".join(runs), style="Footer", jc=align) if runs else para(style="Footer")
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr {HF_NAMESPACES}>{content}</w:ftr>'


def blank_part(tag: str) -> str:
    """A header (hdr) or footer (ftr) holding one 1pt paragraph, used by the cover section."""
    tiny = para(
        spacing='w:before="0" w:after="0" w:line="20" w:lineRule="exact"',
        run_props='<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>',
    )
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:{tag} {HF_NAMESPACES}>{tiny}</w:{tag}>'


def settings_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        '<w:updateFields w:val="true"/></w:settings>'
    )


def content_types_xml(has_images: bool, header: bool, footer: bool, settings: bool, cover: bool = False) -> str:
    base = "application/vnd.openxmlformats-officedocument.wordprocessingml"
    parts = [
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '<Default Extension="xml" ContentType="application/xml"/>',
    ]
    if has_images:
        parts.append('<Default Extension="png" ContentType="image/png"/>')
    parts.append(f'<Override PartName="/word/document.xml" ContentType="{base}.document.main+xml"/>')
    parts.append(f'<Override PartName="/word/styles.xml" ContentType="{base}.styles+xml"/>')
    if settings:
        parts.append(f'<Override PartName="/word/settings.xml" ContentType="{base}.settings+xml"/>')
    if header:
        parts.append(f'<Override PartName="/word/header1.xml" ContentType="{base}.header+xml"/>')
    if footer:
        parts.append(f'<Override PartName="/word/footer1.xml" ContentType="{base}.footer+xml"/>')
    if cover:
        parts.append(f'<Override PartName="/word/header2.xml" ContentType="{base}.header+xml"/>')
        parts.append(f'<Override PartName="/word/footer2.xml" ContentType="{base}.footer+xml"/>')
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        + "".join(parts)
        + "</Types>"
    )


def root_relationships_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>"""


def document_relationships_xml(images, header: bool, footer: bool, settings: bool, cover: bool = False) -> str:
    kind = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    relationships = [f'<Relationship Id="rId1" Type="{kind}/styles" Target="styles.xml"/>']
    if settings:
        relationships.append(f'<Relationship Id="rId2" Type="{kind}/settings" Target="settings.xml"/>')
    if header:
        relationships.append(f'<Relationship Id="rId3" Type="{kind}/header" Target="header1.xml"/>')
    if footer:
        relationships.append(f'<Relationship Id="rId4" Type="{kind}/footer" Target="footer1.xml"/>')
    if cover:
        relationships.append(f'<Relationship Id="rId5" Type="{kind}/header" Target="header2.xml"/>')
        relationships.append(f'<Relationship Id="rId6" Type="{kind}/footer" Target="footer2.xml"/>')
    for relation_id, _, archive_name in images:
        relationships.append(f'<Relationship Id="{relation_id}" Type="{kind}/image" Target="media/{archive_name}"/>')
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + "".join(relationships)
        + "</Relationships>"
    )


def write_docx(output: Path, entries: list[tuple[str, str]], images) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_name(output.name + ".tmp")
    if temporary.exists():
        temporary.unlink()
    try:
        with ZipFile(temporary, "w", ZIP_DEFLATED) as archive:
            for name, data in entries:
                archive.writestr(name, data)
            for _, source, archive_name in images:
                archive.write(source, f"word/media/{archive_name}")
        temporary.replace(output)
    finally:
        if temporary.exists():
            temporary.unlink()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", required=True, help="Markdown draft to convert.")
    parser.add_argument("--image", action="append", default=[], metavar="PNG",
                        help="PNG matched to the next Figure marker; repeat once per figure.")
    parser.add_argument("--output", required=True, help="Destination DOCX path.")
    parser.add_argument("--theme", choices=tuple(THEMES), help="Overrides 'theme' in the front matter.")
    parser.add_argument("--cover", choices=COVERS, help="Overrides 'cover' in the front matter.")
    parser.add_argument("--page-numbers", metavar="FORMAT",
                        help="on, off, or a format such as 'Page {page} of {total}'. Overrides the front matter.")
    parser.add_argument("--page-size", choices=tuple(PAGE_SIZES), help="Overrides 'page_size'.")
    parser.add_argument("--toc", action="store_true", help="Add a table of contents (same as 'toc: on').")
    parser.add_argument("--logo", metavar="PNG", help="Cover logo PNG. Overrides 'logo'.")
    args = parser.parse_args()

    markdown = Path(args.input)
    if not markdown.is_file():
        raise FileNotFoundError(f"Markdown input does not exist: {markdown}")

    meta, lines = split_front_matter(markdown.read_text(encoding="utf-8-sig").splitlines())
    settings = resolve_settings(meta, args, lines)
    theme = THEMES[settings["theme"]]
    page_w, page_h = PAGE_SIZES[settings["page_size"]]
    text_width = page_w - MARGIN["left"] - MARGIN["right"]

    body, images, headings, counts = build_body(lines, args.image, settings, theme, text_width)

    parts: list[str] = []
    has_cover = settings["cover"] != "none"
    cover_png = None
    if has_cover:
        import cover_art  # Pillow-based; only needed when a cover is requested

        cover_png = Path(args.output).with_name(Path(args.output).stem + ".cover.png")
        cover_art.render_cover(settings["cover"], theme, settings, (page_w, page_h), cover_png, settings["logo"])
        images.insert(0, ("rId98", cover_png, "cover.png"))
        # The cover is its own section: zero margins, its own 1pt header/footer, no page number.
        parts.append(cover_paragraph("rId98", page_w, page_h, settings["title"],
                                     section_xml(page_w, page_h, margin=0, cover=True)))
    if settings["toc"]:
        parts.append(toc_xml(headings, settings, text_width))
    parts.extend(body)

    has_header = bool(settings["header"])
    has_footer = bool(settings["page_format"])
    total_field = "SECTIONPAGES" if has_cover else "NUMPAGES"
    final_section = section_xml(page_w, page_h, header=has_header, footer=has_footer, restart=has_cover)

    entries = [
        ("[Content_Types].xml", content_types_xml(bool(images), has_header, has_footer, settings["toc"], has_cover)),
        ("_rels/.rels", root_relationships_xml()),
        ("word/document.xml", document_xml(parts, final_section)),
        ("word/styles.xml", styles_xml(theme, text_width, settings["language"])),
        ("word/_rels/document.xml.rels", document_relationships_xml(images, has_header, has_footer, settings["toc"], has_cover)),
    ]
    if has_cover:
        entries.append(("word/header2.xml", blank_part("hdr")))
        entries.append(("word/footer2.xml", blank_part("ftr")))
    if settings["toc"]:
        entries.append(("word/settings.xml", settings_xml()))
    if has_header:
        entries.append(("word/header1.xml", header_xml(settings["header"], theme)))
    if has_footer:
        entries.append(("word/footer1.xml", footer_xml(settings["page_format"], settings["page_align"], total_field)))

    output = Path(args.output)
    try:
        write_docx(output, entries, images)
    finally:
        if cover_png and cover_png.exists():
            cover_png.unlink()

    report = {
        "status": "ok",
        "output": str(output),
        "theme": settings["theme"],
        "cover": settings["cover"],
        "page_size": settings["page_size"],
        "language": settings["language"],
        "page_numbers": settings["page_format"] or "off",
        "header": settings["header"] or None,
        "toc": settings["toc"],
        "logo": str(settings["logo"]) if settings["logo"] else None,
        "images": [str(source) for relation_id, source, _ in images if relation_id != "rId98"],
        **counts,
    }
    print(f"Built DOCX: {output}")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
