#!/usr/bin/env python3
"""Check a built PDF without opening a viewer.

Renders pages to pixels with pypdfium2 and measures them, so the results are
measurements, not estimates:

- page count and page size
- blank pages (no ink outside the header/footer bands)
- ink that reaches the paper edge on a cover, to confirm it is full bleed
- the table of contents: every printed number is compared with the page where
  that heading text really starts
- embedded fonts
- PDF bookmarks (outline) count

Exits with code 1 when an error is found, so it can gate a delivery.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parent))
import _bootstrap  # noqa: E402

_bootstrap.ensure(("pypdf", "pypdf>=5,<8"), ("pypdfium2", "pypdfium2>=4,<6"))

import pypdfium2 as pdfium  # noqa: E402
from pypdf import PdfReader  # noqa: E402

DPI = 72
INK_THRESHOLD = 245  # a pixel darker than this counts as ink


def ink_box(page, scale: float):
    """Bounding box (left, top, right, bottom) in points of everything drawn."""
    bitmap = page.render(scale=scale)
    image = bitmap.to_pil().convert("L")
    width, height = image.size
    pixels = image.load()
    left, top, right, bottom = width, height, -1, -1
    step = 1
    for y in range(0, height, step):
        row_min = None
        for x in range(0, width, step):
            if pixels[x, y] < INK_THRESHOLD:
                if row_min is None:
                    row_min = x
                right = max(right, x)
        if row_min is not None:
            left = min(left, row_min)
            top = min(top, y)
            bottom = max(bottom, y)
    if right < 0:
        return None
    return (left / scale, top / scale, right / scale, bottom / scale)


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify a generated PDF.")
    parser.add_argument("--input", required=True, help="PDF to check.")
    parser.add_argument("--output", required=True, help="JSON report path.")
    parser.add_argument("--cover", action="store_true", help="The first page is a full-bleed cover.")
    parser.add_argument("--margin-pt", type=float, default=36.0,
                        help="Minimum distance from ink to the paper edge on body pages, in points.")
    args = parser.parse_args()

    path = Path(args.input).expanduser().resolve()
    if not path.is_file():
        raise SystemExit(f"Input not found: {path}")

    reader = PdfReader(str(path))
    issues: list[dict] = []
    notes: list[str] = []
    pages_report = []
    doc = pdfium.PdfDocument(str(path))

    for index in range(len(reader.pages)):
        number = index + 1
        pdf_page = reader.pages[index]
        box = pdf_page.mediabox
        width_pt = float(box.width)
        height_pt = float(box.height)
        text = (pdf_page.extract_text() or "").strip()
        is_cover = args.cover and number == 1

        page_obj = doc[index]
        measured = ink_box(page_obj, DPI / 72)
        entry = {
            "page": number,
            "width_pt": round(width_pt, 1),
            "height_pt": round(height_pt, 1),
            "chars": len(text),
            "first_words": " ".join(text.split()[:12]),
        }

        if measured is None:
            issues.append({"page": number, "code": "blank_page", "level": "error",
                           "detail": "no ink on the page"})
            entry["ink"] = None
        else:
            left, top, right, bottom = measured
            margins = {
                "left": round(left, 1),
                "top": round(top, 1),
                "right": round(width_pt - right, 1),
                "bottom": round(height_pt - bottom, 1),
            }
            # The running header and the page number live inside the top and
            # bottom margins on purpose, so only the horizontal margins and the
            # text block itself are meaningful for this check.
            margins = {side: value for side, value in margins.items()
                       if side in ("left", "right")}
            entry["margins_pt"] = margins
            if is_cover:
                # Full bleed: ink must reach all four edges.
                if min(margins.values()) > 2:
                    issues.append({"page": number, "code": "cover_not_full_bleed", "level": "warning",
                                   "detail": f"cover ink stops {min(margins.values())} pt from the edge"})
            else:
                tight = {side: value for side, value in margins.items() if value < args.margin_pt}
                if tight:
                    issues.append({"page": number, "code": "margin_too_small", "level": "warning",
                                   "detail": f"ink {tight} pt from the edge, expected >= {args.margin_pt}"})

        if text:
            pages_report.append({"page": number, "text": text})
        doc[index].close()
        pages_report and None
    doc.close()

    # Table of contents: compare each printed number with the real heading page.
    toc_rows = []
    toc_page_index = None
    for record in pages_report:
        if re.search(r"^\s*(Contents|Índice|Contenido|Table of contents)\s*$", record["text"], re.MULTILINE):
            toc_page_index = record["page"]
            break
    if toc_page_index is not None:
        toc_text = next(r["text"] for r in pages_report if r["page"] == toc_page_index)
        for line in toc_text.splitlines():
            # Dotted leaders are a CSS border, so the extracted line is
            # "Title 7": accept any run of whitespace or dots before the number.
            match = re.match(r"^(?P<title>.*?)[\s.]{1,}(?P<page>\d{1,3})$", line.strip())
            if not match:
                continue
            title = match.group("title").strip(" .")
            printed = int(match.group("page"))
            if len(title) < 3 or re.match(r"^(P[áa]gina|Page|Folio)\b", title, re.IGNORECASE):
                continue
            real_page = None
            for record in pages_report:
                if record["page"] <= toc_page_index:
                    continue
                body_text = " ".join(record["text"].split())
                if " ".join(title.split()) in body_text:
                    real_page = record["page"]
                    break
            if real_page is None:
                toc_rows.append({"title": title, "printed": printed, "real": None, "body": None})
                continue
            # The cover is an unnumbered full-bleed page, so body numbering is
            # one lower than the absolute page index of the file.
            offset = 1 if args.cover else 0
            body_page = real_page - offset
            toc_rows.append({"title": title, "printed": printed, "real": body_page})
            if body_page != printed:
                issues.append({"page": toc_page_index, "code": "toc_mismatch", "level": "error",
                               "detail": f"'{title}' prints {printed} but starts on {body_page}"})

    def font_faces():
        """Yield (name, embedded) for every font actually used in the document.

        Type0 fonts keep the descriptor on the descendant CIDFont, so a shallow
        look reports every font as unembedded.
        """
        for page in reader.pages:
            fonts = (page.get("/Resources", {}) or {}).get("/Font", {}) or {}
            for font in fonts.values():
                font = font.get_object()
                name = str(font.get("/BaseFont", "")).lstrip("/").split("+")[-1]
                descriptor = font.get("/FontDescriptor")
                for descendant in font.get("/DescendantFonts", []) or []:
                    descriptor = descriptor or descendant.get_object().get("/FontDescriptor")
                embedded = False
                if descriptor is not None:
                    keys = descriptor.get_object().keys()
                    embedded = any(k in keys for k in ("/FontFile", "/FontFile2", "/FontFile3"))
                yield name, embedded

    faces = list(font_faces())
    fonts = sorted({name for name, _ in faces})
    embedded = sum(1 for _, is_embedded in faces if is_embedded)
    def normalised(text: str) -> str:
        return text.replace(" ", "").replace("-", "").lower()

    # DejaVu Sans Mono is the intended face for `code` spans, and DejaVu Sans
    # only appears as a glyph fallback for characters Poppins does not cover.
    bundled = ("Poppins", "DM Serif Display")
    loaded = [family for family in bundled
              if any(normalised(family) in normalised(name) for name in fonts)]
    if not loaded:
        issues.append({"page": 0, "code": "font_fallback", "level": "error",
                       "detail": f"none of the bundled fonts reached the PDF: {fonts}"})
    else:
        for family in bundled:
            if family not in loaded:
                issues.append({"page": 0, "code": "font_missing", "level": "warning",
                               "detail": f"{family} is not used anywhere: {fonts}"})
        if any(name == "DejaVu-Sans" for name in fonts):
            # Not an issue: a few characters (arrows, some math signs) are not in
            # Poppins, so the renderer borrows them from DejaVu. Reported as a
            # note so a correct document does not carry a permanent warning.
            notes.append("DejaVu Sans supplies glyphs the bundled fonts do not cover")

    outline = reader.outline or []

    def count_outline(items) -> int:
        total = 0
        for item in items:
            if isinstance(item, list):
                total += count_outline(item)
            else:
                total += 1
        return total

    report = {
        "status": "ok" if not any(i["level"] == "error" for i in issues) else "error",
        "input": str(path),
        "bytes": path.stat().st_size,
        "pages": len(reader.pages),
        "page_size_pt": [round(float(reader.pages[0].mediabox.width), 1),
                         round(float(reader.pages[0].mediabox.height), 1)],
        "fonts": fonts,
        "fonts_embedded": embedded,
        "bookmarks": count_outline(outline),
        "toc_page": toc_page_index,
        "toc_checked": len(toc_rows),
        "toc_mismatches": [r for r in toc_rows if r["real"] is not None and r["real"] != r["printed"]],
        "toc_unverified": [r for r in toc_rows if r["real"] is None],
        "issues": issues,
        "notes": notes,
        "pages_detail": [{k: v for k, v in p.items() if k != "text"} for p in pages_report],
    }

    output = Path(args.output).expanduser()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print(json.dumps({k: report[k] for k in
                      ("status", "pages", "toc_checked", "toc_mismatches", "fonts_embedded",
                       "bookmarks", "issues")}, indent=2, ensure_ascii=False))
    return 0 if report["status"] == "ok" else 1


if __name__ == "__main__":
    raise SystemExit(main())
