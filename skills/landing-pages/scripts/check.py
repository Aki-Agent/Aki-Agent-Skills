#!/usr/bin/env python3
"""Same checks as check.js, driven by Playwright. Use it in the agent sandbox or where Node 22 is missing.

Usage: python3 check.py --page <project | out dir | gallery> [--out DIR] [--only a,b] [--widths 360,768,1440] [--channel msedge|chrome]
Exit codes: 0 ok, 1 usage or browser error, 2 design errors.
"""
import argparse
import base64
import functools
import http.server
import importlib.util
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

HEIGHT = {360: 780, 768: 1024, 1440: 900}


def fail(message):
    print(f"ERROR: {message}", file=sys.stderr)
    print(json.dumps({"ok": False, "error": str(message)}))
    sys.exit(1)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        fail(f"{' '.join(cmd)}\n{(r.stderr or r.stdout).strip()}")


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the static export, also when it was built for a subfolder."""
    protocol_version = "HTTP/1.1"  # with 1.0, one connection per file, some are reset on Windows after 19 seconds
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2", ".webp": "image/webp"}

    def translate_path(self, path):
        prefix = os.environ.get("NEXT_PUBLIC_BASE_PATH", "")
        return super().translate_path(path[len(prefix):] if prefix and path.startswith(prefix) else path)

    def log_message(self, *args):
        pass


def bootstrap(channel):
    """Installs Playwright, and its Chromium unless an installed browser is used. Safe to run again."""
    if Path("/workspace").is_dir():
        os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.cache/playwright")
    if importlib.util.find_spec("playwright") is None:
        cmd = [sys.executable, "-m", "pip", "install", "-q", "playwright"]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode and "externally-managed-environment" in r.stderr:
            cmd.append("--break-system-packages")
        if r.returncode:
            run(cmd)
        importlib.invalidate_caches()
    if not channel:
        run([sys.executable, "-m", "playwright", "install", "chromium"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--page", required=True)
    ap.add_argument("--out")
    ap.add_argument("--only", help="page names of a gallery, separated by commas")
    ap.add_argument("--widths", default="360,768,1440")
    ap.add_argument("--channel", help="use an installed browser (msedge, chrome) instead of downloading Chromium")
    a = ap.parse_args()
    given = Path(a.page).resolve()
    root = given / "out" if (given / "out" / "index.html").exists() else given
    if not (root / "index.html").exists():
        fail(f"No index.html in {root}. Run build.js --project first")
    # A landing is the index itself, a panel adds one folder per view, and the index of a gallery is only a list of links.
    folders = sorted(p.parent.relative_to(root).as_posix() for p in root.glob("*/**/index.html"))
    routes = [r for r in folders if not any(part.startswith(("_", "404")) for part in r.split("/"))]
    if "page-root" in (root / "index.html").read_text(encoding="utf-8"):
        routes.insert(0, "")
    pages = [r for r in routes if not a.only or any(n == (r or "page") or r.startswith(n + "/") for n in a.only.split(","))]
    if not pages:
        fail(f"No page matches --only {a.only}")
    out = Path(a.out).resolve() if a.out else root.parent / "check"
    out.mkdir(parents=True, exist_ok=True)
    bootstrap(a.channel)
    from playwright.sync_api import Error, sync_playwright

    audit = (Path(__file__).parent / "audit.js").read_text(encoding="utf-8")
    start, report = time.time(), []
    http.server.ThreadingHTTPServer.request_queue_size = 128  # the default of 5 refuses some of the parallel requests of a page
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    site = f"http://127.0.0.1:{server.server_port}{os.environ.get('NEXT_PUBLIC_BASE_PATH', '')}/"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel=a.channel)
            for name in pages:
                for w in map(int, a.widths.split(",")):
                    page = browser.new_page(viewport={"width": w, "height": HEIGHT.get(w, 900)})
                    broken = []
                    page.on("pageerror", lambda e: broken.append(str(e).split("\n")[0]))
                    page.on("response", lambda r: r.status >= 400 and broken.append(f"{r.status} {r.url}"))
                    page.on("requestfailed", lambda r: "ERR_ABORTED" not in (r.failure or "") and broken.append(f"{r.failure} {r.url}"))
                    page.goto(site + (f"{name}/" if name else ""))
                    page.wait_for_timeout(120)
                    result = page.evaluate(audit)
                    for ms, only in ((0, False), (4000, True), (9000, True)):
                        clip = page.evaluate("([ms, only]) => __landing.freeze(ms, only)", [ms, only])
                        if clip:
                            data = base64.b64encode(page.screenshot(clip=clip, full_page=True)).decode()
                            page.evaluate("url => __landing.measure(url)", f"data:image/png;base64,{data}")
                    contrast = page.evaluate("() => __landing.finish()")
                    label = name.replace("/", "-") or "page"
                    shot = out / f"{label}-{w}.png"
                    page.screenshot(path=str(shot), full_page=True)
                    page.close()
                    errors = [{"severity": "error", "type": "page_error", "where": "page", "detail": d} for d in dict.fromkeys(broken)]
                    report.append({"page": label, **result, "min_contrast": contrast["min_contrast"], "issues": errors + result["issues"] + contrast["issues"], "screenshot": str(shot)})
            browser.close()
    except Error as e:
        fail(e)

    count = lambda s: sum(i["severity"] == s for p in report for i in p["issues"])
    for p in report:
        bad = any(i["severity"] == "error" for i in p["issues"])
        print(f"{'ERROR' if bad else 'WARN ' if p['issues'] else 'OK   '} {p['page']} {p['width']}px  min contrast {p['min_contrast']}:1  {p['screenshot']}")
        for i in p["issues"]:
            print(f"      {i['severity']}: {i['type']} [{i['where']}] {i['detail']}")
    ok, seconds = count("error") == 0, round(time.time() - start, 1)
    (out / "report.json").write_text(json.dumps({"ok": ok, "seconds": seconds, "pages": report}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"ok": ok, "seconds": seconds, "checked": len(report), "errors": count("error"), "warnings": count("warning"), "report": str(out / "report.json")}))
    sys.exit(0 if ok else 2)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
