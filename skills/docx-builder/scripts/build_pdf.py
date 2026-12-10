#!/usr/bin/env python3
"""Build a print-ready PDF from the same Markdown draft used by build_docx.py.

The draft is not parsed by a second, unrelated tool: this script reads the same
front matter and body syntax, reuses the themes and the cover artwork of
`build_docx.py` / `cover_art.py`, and renders the page with WeasyPrint.

Why two PDFs instead of one: the cover must be a full-bleed unnumbered page and
the body must restart numbering at 1. WeasyPrint ignores `counter-reset: page`
on block elements, so the cover is rendered as its own single-page PDF and
merged in front of the body with pypdf. That also keeps `counter(pages)` equal
to the body page count, which is what `{total}` means in build_docx.py.

Why two passes: `target-counter()` returns 0 inside flex containers in
WeasyPrint and the table of contents needs real numbers. Pass 1 lays out the
body and records the page of every heading anchor; pass 2 prints those numbers
in a fixed-width column, so pagination does not shift between passes.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_DIR = SCRIPT_DIR.parent
FONT_DIR = SKILL_DIR / "fonts"

INLINE = re.compile(r"(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)")
FIGURE = re.compile(r"^(Figure|Figura)\s+(\d+)\.\s*(.+)$")
PAGE_BREAK = "[pagebreak]"

FONT_FILES = {
    "Poppins": [
        ("Poppins-Light.ttf", 300, "normal"),
        ("Poppins-Regular.ttf", 400, "normal"),
        ("Poppins-Medium.ttf", 500, "normal"),
        ("Poppins-SemiBold.ttf", 600, "normal"),
        ("Poppins-Bold.ttf", 700, "normal"),
    ],
    "DM Serif Display": [
        ("DMSerifDisplay-Regular.ttf", 400, "normal"),
        ("DMSerifDisplay-Italic.ttf", 400, "italic"),
    ],
}


sys.path.insert(0, str(SCRIPT_DIR))
import _bootstrap  # noqa: E402

_bootstrap.ensure(("weasyprint", "weasyprint>=66,<71"), ("pypdf", "pypdf>=5,<8"))

from pypdf import PdfReader, PdfWriter  # noqa: E402
from weasyprint import CSS, HTML  # noqa: E402
from weasyprint.text.fonts import FontConfiguration  # noqa: E402

import build_docx  # noqa: E402  (single source of truth for themes and page sizes)
import cover_art  # noqa: E402

# WeasyPrint ignores @font-face unless the identical FontConfiguration object
# is passed to every CSS object and to write_pdf(); without it the embedded
# Poppins and DM Serif Display fonts are silently replaced by DejaVu.
FONT_CONFIG = FontConfiguration()


# ------------------------------------------------------------------ text helpers


def parse_front_matter(text: str) -> tuple[dict, str]:
    meta: dict[str, str] = {}
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) == 3:
            for line in parts[1].strip().splitlines():
                if ":" in line:
                    key, value = line.split(":", 1)
                    meta[key.strip()] = value.strip()
            return meta, parts[2].lstrip("\n")
    return meta, text


def inline(text: str) -> str:
    out = []
    for part in INLINE.split(text):
        if not part:
            continue
        if part.startswith("`") and part.endswith("`") and len(part) > 2:
            out.append(f"<code>{html.escape(part[1:-1])}</code>")
        elif part.startswith("**") and part.endswith("**") and len(part) > 4:
            out.append(f"<strong>{html.escape(part[2:-2])}</strong>")
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            out.append(f"<em>{html.escape(part[1:-1])}</em>")
        else:
            out.append(html.escape(part))
    return "".join(out)


def slug(text: str, used: set) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "section"
    name, n = base, 2
    while name in used:
        name = f"{base}-{n}"
        n += 1
    used.add(name)
    return name


def is_block_start(line: str) -> bool:
    return (
        not line
        or line.startswith(("#", "|", ">", "`", PAGE_BREAK))
        or bool(re.match(r"^[-*]\s+|^\d{1,2}\.\s+", line))
        or bool(FIGURE.match(line))
        or line == "---"
    )


# ------------------------------------------------------------------ body parser


def build_body(body: str, image_paths: list[str]) -> tuple[list[str], list[tuple[int, str, str]]]:
    """Return (html blocks, toc entries as (level, anchor, text))."""
    lines = body.split("\n")
    blocks: list[str] = []
    toc: list[tuple[int, str, str]] = []
    used: set[str] = set()
    images = list(image_paths)
    i, total = 0, len(lines)

    while i < total:
        line = lines[i].strip()

        if not line or line == "---":
            if line == "---":
                blocks.append('<hr class="rule">')
            i += 1
            continue

        if line == PAGE_BREAK:
            blocks.append('<div class="pagebreak"></div>')
            i += 1
            continue

        if line.startswith("### "):
            text = line[4:].strip()
            anchor = slug(text, used)
            blocks.append(f'<h3 id="{anchor}">{inline(text)}</h3>')
            toc.append((2, anchor, text))
            i += 1
            continue

        if line.startswith("## "):
            text = line[3:].strip()
            anchor = slug(text, used)
            blocks.append(f'<h2 id="{anchor}">{inline(text)}</h2>')
            toc.append((1, anchor, text))
            i += 1
            continue

        if line.startswith("# "):
            text = line[2:].strip()
            blocks.append(f'<h1 class="doctitle">{inline(text)}</h1>')
            i += 1
            continue

        if line.startswith("|"):
            rows = []
            while i < total and lines[i].strip().startswith("|"):
                cells = lines[i].strip().strip("|").split("|")
                rows.append([c.strip() for c in cells])
                i += 1
            header, data = rows[0], rows[1:]
            data = [r for r in data if not re.match(r"^:?-{3,}", r[0].replace(" ", ""))]
            head = "".join(f"<th>{inline(c)}</th>" for c in header)
            body_rows = "".join(
                "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in data
            )
            blocks.append(f"<table><thead><tr>{head}</tr></thead><tbody>{body_rows}</tbody></table>")
            continue

        if line.startswith(">"):
            buf = []
            while i < total and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip().lstrip(">").strip())
                i += 1
            text = " ".join(buf)
            label, rest = "", text
            m = re.match(r"^\*\*(.+?):\*\*\s*(.*)$", text)
            if m:
                label, rest = m.group(1), m.group(2)
            lead = f'<span class="lead">{html.escape(label)}</span> ' if label else ""
            blocks.append(f'<div class="callout"><p>{lead}{inline(rest)}</p></div>')
            continue

        m = FIGURE.match(line)
        if m:
            word, number, caption = m.group(1), int(m.group(2)), m.group(3).strip()
            if not images:
                raise SystemExit(
                    f'Figure {number} has no matching --image argument: add one, in order, '
                    f'or remove the "Figure {number}." line'
                )
            src = images.pop(0)
            blocks.append(
                f'<figure><img src="{html.escape(src)}" alt="{word} {number}">'
                f'<figcaption><span class="figno">{word} {number}.</span> {inline(caption)}'
                f"</figcaption></figure>"
            )
            i += 1
            continue

        if re.match(r"^[-*]\s+", line):
            items = []
            while i < total and re.match(r"^[-*]\s+", lines[i].strip()):
                items.append(re.sub(r"^[-*]\s+", "", lines[i].strip()))
                i += 1
            blocks.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ul>")
            continue

        if re.match(r"^\d{1,2}\.\s+", line):
            items = []
            while i < total and re.match(r"^\d{1,2}\.\s+", lines[i].strip()):
                items.append(re.sub(r"^\d{1,2}\.\s+", "", lines[i].strip()))
                i += 1
            blocks.append("<ol>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ol>")
            continue

        if line.startswith("`") and line.endswith("`") and line.count("`") == 2:
            blocks.append(f'<div class="formula">{html.escape(line[1:-1])}</div>')
            i += 1
            continue

        buf = [line]
        i += 1
        while i < total and not is_block_start(lines[i].strip()):
            buf.append(lines[i].strip())
            i += 1
        blocks.append(f"<p>{inline(' '.join(buf))}</p>")

    if images:
        raise SystemExit(
            f"{len(images)} --image argument(s) left over: every image needs a "
            f'"Figure <n>. Caption." line before it'
        )
    return blocks, toc


# ------------------------------------------------------------------ stylesheet


def font_faces() -> str:
    out = []
    for family, faces in FONT_FILES.items():
        for filename, weight, style in faces:
            path = FONT_DIR / filename
            if not path.is_file():
                raise SystemExit(f"Bundled font missing: {path}")
            out.append(
                f'@font-face {{ font-family: "{family}"; src: url("{path.as_uri()}"); '
                f"font-weight: {weight}; font-style: {style}; }}"
            )
    return "\n".join(out)


def stylesheet(theme: dict, page: tuple[float, float], settings: dict) -> str:
    accent = "#" + theme["accent"]
    text = "#" + theme["text"]
    muted = "#" + theme["muted"]
    light = "#" + theme["accent_light"]
    rule = theme["heading_rule"]
    width, height = page

    header = (settings.get("header") or "").replace('"', "'")
    footer = (settings.get("page_numbers") or "").replace('"', "'")
    footer_css = ""
    if footer:
        content = footer.replace("{page}", '" counter(page) "').replace("{total}", '" counter(pages) "')
        align = settings.get("page_number_align", "center")
        footer_css = (
            f'@bottom-{align} {{ content: "{content}"; font-family: Poppins; font-size: 7.8pt; '
            f"color: {muted}; letter-spacing: .04em; vertical-align: top; padding-top: 4mm; }}"
        )
    header_css = (
        f'@top-left {{ content: "{header}"; font-family: Poppins; font-size: 7.2pt; font-weight: 500; '
        f"letter-spacing: .08em; text-transform: uppercase; color: {muted}; "
        f"vertical-align: bottom; padding-bottom: 3.5mm; }}"
        if header
        else ""
    )

    return f"""
{font_faces()}

@page {{
  size: {width}mm {height}mm;
  margin: 24mm 20mm 18mm 20mm;
  {header_css}
  {footer_css}
}}

html {{ font-family: Poppins, sans-serif; color: {text}; }}
body {{ margin: 0; font-size: 10.1pt; font-weight: 300; line-height: 1.6; hyphens: auto; orphans: 3; widows: 3; }}

h1, h2, h3 {{ color: {accent}; break-after: avoid; break-inside: avoid; }}
h2 {{
  font-family: "DM Serif Display", serif; font-weight: 400; font-size: 18.5pt;
  margin: 11mm 0 4.5mm 0; padding-bottom: 2.4mm;
  {"border-bottom: 1.2pt solid " + accent + ";" if rule else ""}
  bookmark-level: 1; bookmark-label: content(text);
}}
h3 {{
  font-family: Poppins, sans-serif; font-weight: 600; font-size: 11.2pt;
  margin: 6.5mm 0 2.2mm 0; bookmark-level: 2; bookmark-label: content(text);
}}
h1.doctitle {{ font-family: "DM Serif Display", serif; font-weight: 400; font-size: 25pt; margin: 0 0 6mm 0; }}

p {{ margin: 0 0 3.2mm 0; text-align: justify; }}
ul, ol {{ margin: 0 0 3.8mm 0; }}
li {{ margin-bottom: 1.5mm; text-align: justify; }}
ul {{ list-style: none; padding-left: 5.4mm; }}
ul li {{ position: relative; }}
ul li::before {{
  content: ""; position: absolute; left: -5.2mm; top: 2.3mm;
  width: 1.5mm; height: 1.5mm; background: {accent}; border-radius: .3mm;
}}
ol {{ list-style: none; counter-reset: step; padding-left: 7mm; }}
ol li {{ counter-increment: step; position: relative; }}
ol li::before {{
  content: counter(step); position: absolute; left: -7mm; top: .1mm;
  font-size: 8.3pt; font-weight: 600; color: {accent};
  width: 4.4mm; text-align: right; font-variant-numeric: tabular-nums;
}}

strong {{ font-weight: 600; color: {text}; }}
code {{
  font-family: "DejaVu Sans Mono", monospace; font-size: 8.5pt;
  background: {light}; color: {accent}; padding: .2mm 1mm; border-radius: .7mm;
}}
.formula {{
  font-size: 12.5pt; font-weight: 300; color: {accent}; text-align: center;
  margin: 4.2mm 0; break-inside: avoid;
}}
hr.rule {{ border: 0; border-top: .8pt solid {light}; margin: 5mm 0; }}
.pagebreak {{ break-after: page; }}

.callout {{
  background: {light}; border-left: 2.4pt solid {accent};
  padding: 3.6mm 4.6mm 1.4mm 4.6mm; margin: 4.6mm 0; break-inside: avoid;
}}
.callout p {{ margin-bottom: 2.2mm; font-size: 9.7pt; text-align: left; }}
.callout .lead {{
  font-weight: 600; color: {accent}; text-transform: uppercase;
  font-size: 7.9pt; letter-spacing: .12em; margin-right: 1.5mm;
}}

table {{ width: 100%; border-collapse: collapse; margin: 3.2mm 0 4.6mm 0; font-size: 8.9pt; line-height: 1.4; }}
thead {{ display: table-header-group; }}
tr {{ break-inside: avoid; }}
th {{
  background: {accent}; color: #FFFFFF; font-weight: 500; font-size: 8.3pt;
  text-align: left; padding: 2.2mm 2.4mm; letter-spacing: .02em;
}}
td {{ padding: 2.1mm 2.4mm; border-bottom: .6pt solid {light}; vertical-align: top; }}
tbody tr:nth-child(even) td {{ background: {light}; }}

figure {{ margin: 4.6mm 0; break-inside: avoid; text-align: center; }}
figure img {{ width: 100%; max-width: 170mm; display: block; margin: 0 auto; }}
figcaption {{ font-size: 8.2pt; line-height: 1.45; color: {muted}; font-style: italic; margin-top: 2mm; text-align: left; }}
figcaption .figno {{
  font-style: normal; font-weight: 600; color: {accent};
  text-transform: uppercase; font-size: 7.5pt; letter-spacing: .07em; margin-right: 1.3mm;
}}
"""


# ------------------------------------------------------------------ assembly


def toc_html(entries, pages: dict[str, int] | None, title: str, accent: str) -> str:
    items = []
    for level, anchor, text in entries:
        number = str(pages.get(anchor, "")) if pages else ""
        items.append(
            f'<li class="lvl{level}"><a href="#{anchor}">'
            f'<span class="dots"></span><span class="t">{inline(text)}</span>'
            f'<span class="pnum">{number}</span></a></li>'
        )
    return f"""
<section class="toc">
  <h2 class="toc-title">{html.escape(title)}</h2>
  <div class="toc-rule"></div>
  <ul>{''.join(items)}</ul>
</section>
"""


def toc_css(accent: str, muted: str, light: str) -> str:
    # Absolute positioning keeps every page number in the same column; dotted
    # leaders are drawn as a border under the row, not as repeated characters.
    return f"""
.toc {{ break-after: page; bookmark-level: none; }}
.toc-title {{
  font-family: "DM Serif Display", serif; font-weight: 400; font-size: 26pt;
  color: {accent}; margin: 0; border: 0; padding: 0; bookmark-level: none;
}}
.toc-rule {{ border-bottom: 1.6pt solid {accent}; width: 24mm; margin: 3mm 0 8mm 0; }}
.toc ul {{ list-style: none; margin: 0; padding: 0; }}
.toc li {{ position: relative; margin: 0; }}
.toc li::before {{ content: none; display: none; }}
.toc li a {{ display: block; position: relative; text-decoration: none; padding: 1.5mm 0 1.1mm 0; }}
.toc li.lvl1 a {{ font-size: 10.2pt; font-weight: 500; color: {accent}; }}
.toc li.lvl2 {{ padding-left: 8mm; }}
.toc li.lvl2 a {{ font-size: 9.3pt; font-weight: 300; color: {muted}; padding: 1mm 0 .7mm 0; }}
.toc .dots {{ position: absolute; left: 0; right: 13mm; bottom: 2.3mm; border-bottom: .75pt dotted {light}; }}
.toc li.lvl2 .dots {{ bottom: 2mm; border-bottom-color: {light}; }}
.toc .t {{ position: relative; background: #FFFFFF; padding-right: 2.5mm; }}
.toc .pnum {{
  position: absolute; right: 0; top: 1.5mm; width: 11mm; text-align: right;
  font-variant-numeric: tabular-nums; font-size: 9.3pt; color: {muted};
}}
.toc li.lvl1 .pnum {{ color: {accent}; font-weight: 500; }}
.toc li.lvl2 .pnum {{ top: 1mm; }}
"""


def page_mm(twips: tuple[int, int]) -> tuple[float, float]:
    return (round(twips[0] / 1440 * 25.4, 2), round(twips[1] / 1440 * 25.4, 2))


def build_css(css: str) -> CSS:
    return CSS(string=css, font_config=FONT_CONFIG)


def render(doc_html: str, css: str, base: Path):
    document = HTML(string=doc_html, base_url=str(base) + "/")
    return document.render(stylesheets=[build_css(css)], font_config=FONT_CONFIG)


def build_document(meta: dict, blocks, entries, pages, css_common: str) -> str:
    theme = settings_theme(meta)
    title = meta.get("title", "")
    subtitle = meta.get("subtitle", "")
    author = meta.get("author", "")
    date = meta.get("date", "")
    language = meta.get("language", "en-US")

    parts = []
    if meta.get("toc", "off").lower() in {"on", "true", "yes", "1"}:
        parts.append(toc_html(entries, pages, meta.get("toc_title", "Contents"), "#" + theme["accent"]))
    parts.append("<main>")
    parts.extend(blocks)
    parts.append("</main>")

    metas = [
        f'<meta name="author" content="{html.escape(author)}">',
        f'<meta name="description" content="{html.escape(subtitle)}">',
        f'<meta name="keywords" content="{html.escape(meta.get("keywords", ""))}">',
        '<meta name="generator" content="docx-builder build_pdf.py">',
    ]
    return (
        f'<!DOCTYPE html><html lang="{html.escape(language)}"><head><meta charset="utf-8">'
        f"<title>{html.escape(title)}</title>"
        + "".join(m for m in metas if '""' not in m)
        + f"</head><body>{''.join(parts)}</body></html>"
    )


_THEME_CACHE: dict = {}


def settings_theme(meta: dict) -> dict:
    name = meta.get("theme", "plain")
    if name not in _THEME_CACHE:
        _THEME_CACHE[name] = build_docx.THEMES[name]
    return _THEME_CACHE[name]


def main() -> int:
    started = time.time()
    parser = argparse.ArgumentParser(
        description="Build a print-ready PDF from a docx-builder Markdown draft."
    )
    parser.add_argument("--input", required=True, help="Markdown draft, same file used for the DOCX.")
    parser.add_argument("--output", required=True, help="Destination PDF path.")
    parser.add_argument("--image", action="append", default=[], metavar="PNG",
                        help='One image per "Figure n." line, in order. Repeat the flag.')
    parser.add_argument("--theme", choices=tuple(build_docx.THEMES), help="Overrides 'theme'.")
    parser.add_argument("--cover", choices=build_docx.COVERS, help="Overrides 'cover'.")
    parser.add_argument("--toc", choices=("on", "off"), help="Overrides 'toc'.")
    parser.add_argument("--page-numbers", metavar="FORMAT", help="Overrides 'page_numbers'.")
    parser.add_argument("--page-size", choices=("a4", "letter"), help="Overrides 'page_size'.")
    parser.add_argument("--logo", metavar="PNG", help="Cover logo. Overrides 'logo'.")
    parser.add_argument("--keep-html", action="store_true", help="Write the intermediate HTML next to the PDF.")
    args = parser.parse_args()

    source = Path(args.input).expanduser()
    if not source.is_file():
        raise SystemExit(f"Input not found: {source}")
    output = Path(args.output).expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)

    meta, body = parse_front_matter(source.read_text(encoding="utf-8"))
    for key, value in (("theme", args.theme), ("cover", args.cover), ("toc", args.toc),
                       ("page_numbers", args.page_numbers), ("page_size", args.page_size),
                       ("logo", args.logo)):
        if value is not None:
            meta[key] = value

    theme_name = meta.get("theme", "plain")
    if theme_name not in build_docx.THEMES:
        raise SystemExit(f"Unknown theme {theme_name!r}; valid: {', '.join(build_docx.THEMES)}")
    if meta.get("page_size", "letter") not in build_docx.PAGE_SIZES:
        raise SystemExit("page_size must be 'a4' or 'letter'")
    cover_style = meta.get("cover", "none")
    if cover_style not in build_docx.COVERS:
        raise SystemExit(f"Unknown cover {cover_style!r}; valid: {', '.join(build_docx.COVERS)}")
    has_cover = cover_style != "none"
    if has_cover and not meta.get("title"):
        raise SystemExit("A cover needs a title. Add 'title: ...' to the front matter.")

    images = []
    for path in args.image:
        image = Path(path).expanduser().resolve()
        if not image.is_file():
            raise SystemExit(f"--image not found: {image}")
        if image.suffix.lower() != ".png":
            raise SystemExit(f"--image must be a PNG: {image}")
        images.append(image.as_uri())

    blocks, entries = build_body(body, images)
    theme = settings_theme(meta)
    page = page_mm(build_docx.PAGE_SIZES[meta.get("page_size", "letter")])
    css = stylesheet(theme, page, meta)
    if meta.get("toc", "off").lower() in {"on", "true", "yes", "1"}:
        css += toc_css("#" + theme["accent"], "#" + theme["muted"], "#" + theme["accent_light"])

    # Pass 1: measure where every heading lands.
    measuring = build_document(meta, blocks, entries, None, css)
    first = render(measuring, css, source.parent)
    anchors: dict[str, int] = {}
    for index, page_box in enumerate(first.pages, start=1):
        for name in page_box.anchors:
            anchors.setdefault(name, index)

    # Pass 2: same HTML with the real numbers in a fixed-width column.
    final_html = build_document(meta, blocks, entries, anchors, css)
    if args.keep_html:
        output.with_suffix(".html").write_text(final_html, encoding="utf-8")
    body_pdf = render(final_html, css, source.parent).write_pdf(font_config=FONT_CONFIG)

    writer = PdfWriter(clone_from=PdfReader(io_bytes(body_pdf)))
    cover_png = None
    if has_cover:
        cover_png = output.with_suffix(".cover.png")
        logo = Path(meta["logo"]).expanduser().resolve() if meta.get("logo") else None
        if logo is not None and not logo.is_file():
            raise SystemExit(f"Logo not found: {logo}")
        cover_art.render_cover(cover_style, theme, meta, build_docx.PAGE_SIZES[meta["page_size"]],
                               cover_png, logo)
        width, height = page
        cover_doc = (
            f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
            f"@page {{ size: {width}mm {height}mm; margin: 0; }}"
            f"html, body {{ margin: 0; padding: 0; }}"
            f"img {{ display: block; width: {width}mm; height: {height}mm; }}"
            f'</style></head><body><img src="{cover_png.as_uri()}" alt=""></body></html>'
        )
        cover_pdf = HTML(string=cover_doc).write_pdf(font_config=FONT_CONFIG)
        merged = PdfWriter()
        merged.append(PdfReader(io_bytes(cover_pdf)))
        merged.append(PdfReader(io_bytes(body_pdf)))
        writer = merged

    writer.add_metadata({
        "/Title": meta.get("title", output.stem),
        "/Author": meta.get("author", ""),
        "/Subject": meta.get("subtitle", ""),
        "/Keywords": meta.get("keywords", ""),
        "/Creator": "docx-builder build_pdf.py",
    })
    with output.open("wb") as handle:
        writer.write(handle)

    missing = [anchor for _, anchor, _ in entries if anchor not in anchors]
    report = {
        "status": "ok" if not missing else "warning",
        "output": str(output),
        "bytes": output.stat().st_size,
        "pages_total": len(PdfReader(str(output)).pages),
        "body_pages": len(first.pages),
        "has_cover": has_cover,
        "toc_entries": len(entries),
        "toc_pages": {text: anchors.get(anchor) for _, anchor, text in entries},
        "missing_anchors": missing,
        "seconds": round(time.time() - started, 2),
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))

    if cover_png is not None and cover_png.exists():
        cover_png.unlink()

    if report["status"] != "ok":
        raise SystemExit(1)
    return 0


def io_bytes(data: bytes):
    import io
    return io.BytesIO(data)


if __name__ == "__main__":
    raise SystemExit(main())
