"""Render a DOCX in headless Chromium and check every page for layout problems.

Uses Playwright and the docx-preview library (the same renderer as a web
preview). Writes one PNG per page (page-1 is the cover when there is one), a
contact sheet, and a JSON report with automatic checks:

- cover_overflow (error): the cover section is taller than one page.
- broken_image (error): an image failed to load.
- wide_element (warning): a table or image is wider than the text area.
- blank_page (warning): a page with no text and no image.
- markdown_leak (warning): unconverted Markdown such as '## ', '**' or '|---|'.

docx-preview breaks pages only at section and explicit page breaks, so a long
body section is one tall screenshot; `estimated_pages` divides its height by
the page height. Fields (page numbers, TOC numbers) are not computed by the
renderer and show their stored placeholder value.
"""

from __future__ import annotations

import argparse
import base64
import importlib
import json
import math
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

LIBS = {
    "jszip.min.js": "https://unpkg.com/jszip@3.10.1/dist/jszip.min.js",
    "docx-preview.min.js": "https://unpkg.com/docx-preview@0.3.5/dist/docx-preview.min.js",
}

PAGE_SCRIPT = r"""
async (b64) => {
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const host = document.getElementById('out');
  await docx.renderAsync(new Blob([bytes]), host, null, {
    renderHeaders: true, renderFooters: true, breakPages: true,
    ignoreLastRenderedPageBreak: true, experimental: true,
  });
  await Promise.all([...host.querySelectorAll('img')].map(img =>
    img.complete ? null : new Promise(r => { img.onload = img.onerror = r; })));
  const leak = /(^|\n)\s*(#{1,6} |\*\*|\|\s*-{3,})/;
  return [...host.querySelectorAll('section.docx')].map((s, i) => {
    s.setAttribute('data-page', String(i + 1));
    const cs = getComputedStyle(s);
    // min-height is declared in pt; measure it in px so it compares with scrollHeight.
    const probe = document.createElement('div');
    probe.style.height = s.style.minHeight || cs.minHeight;
    document.body.appendChild(probe);
    const declared = probe.getBoundingClientRect().height || s.getBoundingClientRect().height;
    probe.remove();
    const box = s.getBoundingClientRect();
    const padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
    const contentRight = box.right - padR + 2, contentLeft = box.left + padL - 2;
    const issues = [];
    const article = s.querySelector('article') || s;
    const contentHeight = article.scrollHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    s.querySelectorAll('table, img').forEach(el => {
      const r = el.getBoundingClientRect();
      const anchored = getComputedStyle(el).position === 'absolute' || el.closest('[style*="position: absolute"]');
      if (!anchored && (r.right > contentRight || r.left < contentLeft) && r.width > 0)
        issues.push({level: 'warning', check: 'wide_element', detail: `${el.tagName.toLowerCase()} ${Math.round(r.width)}px wide, text area ${Math.round(contentRight - contentLeft)}px`});
      if (el.tagName === 'IMG' && el.complete && el.naturalWidth === 0)
        issues.push({level: 'error', check: 'broken_image', detail: el.getAttribute('src')?.slice(0, 60) || 'img'});
    });
    const text = article.innerText.trim();
    if (!text && !s.querySelector('img')) issues.push({level: 'warning', check: 'blank_page', detail: 'no text and no image'});
    const m = text.match(leak);
    if (m) issues.push({level: 'warning', check: 'markdown_leak', detail: JSON.stringify(text.slice(Math.max(0, m.index - 20), m.index + 40))});
    return {
      page: i + 1, width_px: Math.round(box.width), page_height_px: Math.round(declared),
      content_height_px: Math.round(contentHeight),
      estimated_pages: Math.max(1, Math.ceil((contentHeight - 4) / declared)),
      images: s.querySelectorAll('img').length, tables: s.querySelectorAll('table').length,
      text_start: text.replace(/\s+/g, ' ').slice(0, 90), issues,
    };
  });
}
"""


def default_cache() -> Path:
    if os.environ.get("DOCX_BUILDER_CACHE"):
        return Path(os.environ["DOCX_BUILDER_CACHE"])
    if Path("/workspace").is_dir():
        return Path("/workspace/.cache/docx-builder")
    return Path.home() / ".cache" / "docx-builder"


def ensure_module(module: str, package: str):
    try:
        return importlib.import_module(module)
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "--user", package], check=True)
        importlib.invalidate_caches()
        return importlib.import_module(module)


def ensure_libs(cache: Path) -> dict[str, str]:
    lib_dir = cache / "js"
    lib_dir.mkdir(parents=True, exist_ok=True)
    sources = {}
    for name, url in LIBS.items():
        path = lib_dir / name
        if not path.is_file() or path.stat().st_size == 0:
            with urllib.request.urlopen(url, timeout=60) as response:
                path.write_bytes(response.read())
        sources[name] = path.read_text(encoding="utf-8")
    return sources


def launch(playwright):
    try:
        return playwright.chromium.launch()
    except Exception as first:  # browser not downloaded yet
        if "Executable doesn't exist" not in str(first):
            raise
        subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"], check=True)
        return playwright.chromium.launch()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", required=True, help="DOCX file to inspect.")
    parser.add_argument("--output-dir", required=True, help="Folder for page PNGs, contact sheet and report.json.")
    parser.add_argument("--pages", type=int, default=0, help="Only screenshot the first N pages (0 = all).")
    parser.add_argument("--cache-dir", default=None, help="Cache for JS libraries and the Chromium download.")
    args = parser.parse_args()

    docx = Path(args.input)
    if not docx.is_file():
        raise FileNotFoundError(f"DOCX input does not exist: {docx}")
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    cache = Path(args.cache_dir) if args.cache_dir else default_cache()
    cache.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(cache / "ms-playwright"))

    started = time.perf_counter()
    ensure_module("playwright", "playwright>=1.45,<2")
    from playwright.sync_api import sync_playwright

    libs = ensure_libs(cache)
    html = (
        "<!doctype html><html><head><meta charset='utf-8'>"
        "<style>body{margin:0;background:#9a9a9a} .docx-wrapper{background:#9a9a9a!important;padding:20px!important}</style>"
        f"<script>{libs['jszip.min.js']}</script><script>{libs['docx-preview.min.js']}</script>"
        "</head><body><div id='out'></div></body></html>"
    )
    payload = base64.b64encode(docx.read_bytes()).decode("ascii")

    with sync_playwright() as playwright:
        browser = launch(playwright)
        page = browser.new_page(viewport={"width": 1000, "height": 1400}, device_scale_factor=1)
        page.set_content(html)
        pages = page.evaluate(PAGE_SCRIPT, payload)
        limit = args.pages or len(pages)
        for info in pages[:limit]:
            target = out_dir / f"page-{info['page']}.png"
            page.locator(f"section.docx[data-page='{info['page']}']").screenshot(path=str(target))
            info["png"] = str(target)
        browser.close()

    if pages and pages[0]["images"] and pages[0]["estimated_pages"] > 1:
        pages[0]["issues"].append({"level": "error", "check": "cover_overflow",
                                   "detail": f"cover content is {pages[0]['content_height_px']}px, page is {pages[0]['page_height_px']}px"})

    shots = [Path(p["png"]) for p in pages if p.get("png")]
    contact = None
    if shots:
        image_module = ensure_module("PIL.Image", "Pillow>=10,<13")
        thumbs = []
        for path in shots:
            img = image_module.open(path)
            img.thumbnail((360, 520))
            thumbs.append(img.copy())
            img.close()
        columns = min(4, len(thumbs))
        rows = math.ceil(len(thumbs) / columns)
        cell_w, cell_h, gap = 360, 520, 14
        sheet = image_module.new("RGB", (columns * (cell_w + gap) + gap, rows * (cell_h + gap) + gap), (154, 154, 154))
        for index, img in enumerate(thumbs):
            sheet.paste(img, (gap + (index % columns) * (cell_w + gap), gap + (index // columns) * (cell_h + gap)))
        contact = out_dir / "contact-sheet.png"
        sheet.save(contact)

    issues = [dict(issue, page=p["page"]) for p in pages for issue in p["issues"]]
    errors = [i for i in issues if i["level"] == "error"]
    report = {
        "status": "error" if errors else ("warning" if issues else "ok"),
        "input": str(docx),
        "sections_rendered": len(pages),
        "estimated_total_pages": sum(p["estimated_pages"] for p in pages),
        "issues": issues,
        "pages": pages,
        "contact_sheet": str(contact) if contact else None,
        "seconds": round(time.perf_counter() - started, 1),
    }
    (out_dir / "report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Inspected {docx}: {report['status']}, {len(errors)} error(s), {len(issues) - len(errors)} warning(s); "
          f"screenshots in {out_dir}")
    for issue in issues:
        print(f"  page {issue['page']} {issue['level']} {issue['check']}: {issue['detail']}")
    print(json.dumps({k: report[k] for k in ("status", "sections_rendered", "estimated_total_pages", "contact_sheet", "seconds")}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
