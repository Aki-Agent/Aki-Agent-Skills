"""Render a DOCX to PDF and one PNG per page so the layout can be reviewed visually.

Converter order: LibreOffice (soffice/libreoffice on PATH), then Microsoft Word
through COM on Windows. Word also refreshes fields (TOC, page numbers) before
exporting. PNG pages and a contact sheet are produced with PyMuPDF and Pillow,
which are installed on demand.
"""

from __future__ import annotations

import argparse
import importlib
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

WORD_SCRIPT = r"""
$ErrorActionPreference = 'Stop'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($args[0], $false, $true)
  if ($doc -eq $null) { throw "Word could not open the document (Documents.Open returned null; Word may be unlicensed, blocked or showing a dialog)" }
  foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
  $doc.Fields.Update() | Out-Null
  foreach ($section in $doc.Sections) {
    foreach ($footer in $section.Footers) { $footer.Range.Fields.Update() | Out-Null }
  }
  $doc.ExportAsFixedFormat($args[1], 17)
  $doc.Close($false)
} finally {
  $word.Quit()
}
"""


def ensure(module: str, package: str):
    try:
        return importlib.import_module(module)
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "--user", package], check=True)
        importlib.invalidate_caches()
        return importlib.import_module(module)


def to_pdf(docx: Path, out_dir: Path) -> tuple[Path, str]:
    pdf = out_dir / (docx.stem + ".pdf")
    if pdf.exists():
        pdf.unlink()
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if soffice:
        result = subprocess.run(
            [soffice, "--headless", "--convert-to", "pdf", "--outdir", str(out_dir), str(docx)],
            capture_output=True, text=True, timeout=180,
        )
        if result.returncode != 0 or not pdf.is_file():
            raise RuntimeError(f"LibreOffice conversion failed ({result.returncode}): {result.stderr.strip() or result.stdout.strip()}")
        return pdf, "libreoffice"
    if sys.platform == "win32":
        script = out_dir / "_word_export.ps1"
        script.write_text(WORD_SCRIPT, encoding="utf-8")
        try:
            result = subprocess.run(
                ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(script),
                 str(docx.resolve()), str(pdf.resolve())],
                capture_output=True, text=True, timeout=180,
            )
        finally:
            script.unlink(missing_ok=True)
        if result.returncode != 0 or not pdf.is_file():
            raise RuntimeError(f"Word conversion failed ({result.returncode}): {result.stderr.strip() or result.stdout.strip()}")
        return pdf, "word"
    raise RuntimeError("No converter found: install LibreOffice (soffice) or run on Windows with Microsoft Word")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", required=True, help="DOCX file to preview.")
    parser.add_argument("--output-dir", required=True, help="Folder for the PDF, page PNGs and contact sheet.")
    parser.add_argument("--dpi", type=int, default=60, help="PNG resolution (default 60).")
    args = parser.parse_args()

    docx = Path(args.input)
    if not docx.is_file():
        raise FileNotFoundError(f"DOCX input does not exist: {docx}")
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    started = time.perf_counter()
    pdf, converter = to_pdf(docx, out_dir)
    # The legacy "fitz" module name is deprecated; "pymupdf" exists since 1.24.3.
    fitz = ensure("pymupdf", "pymupdf>=1.24.3")
    image_module = ensure("PIL.Image", "Pillow>=10,<13")

    pages = []
    with fitz.open(pdf) as document:
        for number, page in enumerate(document, start=1):
            path = out_dir / f"{docx.stem}-page-{number}.png"
            page.get_pixmap(dpi=args.dpi).save(path)
            pages.append(path)

    thumbs = [image_module.open(path) for path in pages]
    columns = min(4, len(thumbs))
    rows = (len(thumbs) + columns - 1) // columns
    cell_w = max(image.width for image in thumbs)
    cell_h = max(image.height for image in thumbs)
    gap = 16
    sheet = image_module.new("RGB", (columns * (cell_w + gap) + gap, rows * (cell_h + gap) + gap), (200, 200, 200))
    for index, image in enumerate(thumbs):
        x = gap + (index % columns) * (cell_w + gap)
        y = gap + (index // columns) * (cell_h + gap)
        sheet.paste(image, (x, y))
        image.close()
    contact = out_dir / f"{docx.stem}-contact-sheet.png"
    sheet.save(contact)

    report = {
        "status": "ok",
        "converter": converter,
        "pdf": str(pdf),
        "page_count": len(pages),
        "pages": [str(path) for path in pages],
        "contact_sheet": str(contact),
        "seconds": round(time.perf_counter() - started, 1),
    }
    print(f"Rendered {len(pages)} page(s) with {converter}: {contact}")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
