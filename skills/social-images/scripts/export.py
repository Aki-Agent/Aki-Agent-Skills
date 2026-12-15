#!/usr/bin/env python3
"""
Exports social images with Playwright (headless Chromium): the path for the agent sandbox.

Builds the self-contained HTML with `node render.js --html-only` (Node 18+), then opens it
once per format, runs the same QA as render.js (text fit, overflow, overlap, story safe zone,
pixel-measured contrast) and writes PNG and/or JPG plus a JSON report.

Usage:
  python3 scripts/export.py --config post.json --network instagram --out /workspace/social-output/post
  python3 scripts/export.py --config post.json --format square,story --image-format both
  python3 scripts/export.py --template all --format all --out /workspace/social-output/samples

Dependencies are bootstrapped on every run (idempotent): the `playwright` package is
installed into /workspace/.venv (global pip is blocked by PEP 668 in the sandbox; outside it,
<cache>/venv) and the script re-execs itself there. Browser: Playwright's Chromium when
installed, else Chrome or Edge from the system, else `playwright install chromium` into
<cache>/ms-playwright. Cache: /workspace/.cache/social-images, ~/.cache/social-images
elsewhere, or --cache-dir.

Exit codes: 0 ok · 1 usage, input, dependency or browser error · 2 QA errors (images are
still written so they can be inspected).
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import time
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
RENDER_JS = SKILL / "scripts" / "render.js"


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = p.add_mutually_exclusive_group(required=True)
    src.add_argument("--config", help="Config JSON (see SKILL.md).")
    src.add_argument("--template", help="Template name, a,b or all: renders the sample content.")
    p.add_argument("--format", help="square, portrait, story, landscape, a,b or all. Wins over --network.")
    p.add_argument("--network", help="instagram, facebook, linkedin, x, tiktok, whatsapp, youtube (comma-separated).")
    p.add_argument("--out", default="social-output", help="Output folder.")
    p.add_argument("--name", help="Base name of the outputs (default: config file name).")
    p.add_argument("--scale", type=int, default=1, choices=[1, 2, 3], help="Pixel density.")
    p.add_argument("--image-format", default="png", choices=["png", "jpg", "both"])
    p.add_argument("--quality", type=int, default=92, help="JPG quality 1-100.")
    p.add_argument("--strict", action="store_true", help="Warnings also fail.")
    p.add_argument("--cache-dir", help="Cache for the venv and the Chromium download.")
    p.add_argument("--node", default=os.environ.get("NODE", "node"), help="Node executable (18+).")
    a = p.parse_args()
    if not 1 <= a.quality <= 100:
        p.error("--quality must be 1-100")
    return a


def default_cache() -> Path:
    if os.environ.get("SOCIAL_IMAGES_CACHE"):
        return Path(os.environ["SOCIAL_IMAGES_CACHE"])
    if Path("/workspace").is_dir():
        return Path("/workspace/.cache/social-images")
    return Path.home() / ".cache" / "social-images"


def bootstrap(cache: Path) -> None:
    """Imports playwright, or installs it into a venv and re-execs this script under that venv."""
    try:
        import playwright.sync_api  # noqa: F401
        return
    except ImportError:
        pass
    if os.environ.get("SOCIAL_IMAGES_BOOTSTRAPPED"):
        sys.exit("error: playwright still missing after installing it into the venv")
    venv = Path("/workspace/.venv") if Path("/workspace").is_dir() else cache / "venv"
    py = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    ready = py.exists() and subprocess.run([str(py), "-c", "import playwright.sync_api"], capture_output=True).returncode == 0
    if not ready:
        print(f"playwright not found; installing it into {venv}", file=sys.stderr)
        try:
            if not py.exists():
                subprocess.check_call([sys.executable, "-m", "venv", str(venv)])
            subprocess.check_call([str(py), "-m", "pip", "install", "--quiet", "playwright>=1.45,<2"])
        except (subprocess.CalledProcessError, OSError) as e:
            sys.exit(f"error: could not install playwright: {e}")
    os.environ["SOCIAL_IMAGES_BOOTSTRAPPED"] = "1"
    if os.name == "nt":  # execv does not keep the console attached on Windows
        sys.exit(subprocess.call([str(py), *sys.argv]))
    os.execv(str(py), [str(py), *sys.argv])


def launch(pw):
    """Playwright's Chromium, then system Chrome/Edge, then download Chromium once."""
    errors = []
    try:
        return pw.chromium.launch(), "playwright-chromium"
    except Exception as e:  # noqa: BLE001
        errors.append(str(e).splitlines()[0])
    for channel in ("chrome", "msedge"):
        try:
            return pw.chromium.launch(channel=channel), channel
        except Exception as e:  # noqa: BLE001
            errors.append(str(e).splitlines()[0])
    for exe in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if Path(exe).exists():
            try:
                return pw.chromium.launch(executable_path=exe, args=["--no-sandbox", "--disable-dev-shm-usage"]), exe
            except Exception as e:  # noqa: BLE001
                errors.append(str(e).splitlines()[0])
    print("no usable browser; running `playwright install chromium`", file=sys.stderr)
    r = subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"])
    if r.returncode == 0:
        return pw.chromium.launch(), "playwright-chromium (downloaded)"
    raise RuntimeError("no browser could be launched: " + " | ".join(errors))


def build_html(a: argparse.Namespace, out: Path) -> list[dict]:
    """Runs render.js --html-only, which embeds fonts, images and config and resolves the formats."""
    cmd = [a.node, str(RENDER_JS), "--html-only", "--out", str(out)]
    for flag in ("config", "template", "format", "network", "name"):
        v = getattr(a, flag)
        if v:
            cmd += [f"--{flag}", v]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    except FileNotFoundError:
        sys.exit(f"error: Node not found ({a.node}); render.js --html-only needs Node 18+")
    lines = [ln for ln in r.stdout.splitlines() if ln.startswith("{")]
    data = json.loads(lines[-1]) if lines else {}
    if r.returncode != 0 or not data.get("ok"):
        sys.exit(f"error: {data.get('error') or r.stderr.strip() or 'render.js --html-only failed'}")
    return data["jobs"]


def jpeg_size(b: bytes):
    i = 2
    while i + 9 < len(b):
        if b[i] != 0xFF:
            return None
        m, ln = b[i + 1], int.from_bytes(b[i + 2:i + 4], "big")
        if 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(b[i + 7:i + 9], "big"), int.from_bytes(b[i + 5:i + 7], "big")
        i += 2 + ln
    return None


def main() -> int:
    a = parse_args()
    cache = Path(a.cache_dir) if a.cache_dir else default_cache()
    cache.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(cache / "ms-playwright"))
    bootstrap(cache)
    from playwright.sync_api import sync_playwright

    out = Path(a.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    jobs = build_html(a, out)
    t0 = time.perf_counter()
    results = []
    with sync_playwright() as pw:
        try:
            browser, browser_name = launch(pw)
        except Exception as e:  # noqa: BLE001
            print(f"ERROR: {e}", file=sys.stderr)
            print(json.dumps({"ok": False, "error": str(e)}))
            return 1
        for job in jobs:
            for fmt in job["formats"]:
                name, w, h = fmt["name"], fmt["width"], fmt["height"]
                page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=a.scale)
                js_errors = []
                page.on("pageerror", lambda e: js_errors.append(str(e)))
                page.on("console", lambda m: js_errors.append(m.text) if m.type == "error" else None)
                page.goto(Path(job["html"]).as_uri() + f"#format={name}&render")
                clip = {"x": 0, "y": 0, "width": w, "height": h}
                try:
                    page.wait_for_function("window.__ready === true", timeout=20000)
                    qa = page.evaluate("window.__qa")
                    ready = True
                except Exception:  # noqa: BLE001
                    qa, ready = {"issues": [{"severity": "error", "type": "timeout", "field": None, "detail": "The engine did not finish in 20 s"}]}, False
                qa.setdefault("issues", [])
                png = page.screenshot(clip=clip, type="png")
                jpg = page.screenshot(clip=clip, type="jpeg", quality=a.quality) if a.image_format != "png" else None
                contrast = []
                if ready:  # second capture without text: each text color against the real pixels under it
                    page.evaluate("window.__notext(true)")
                    bare = base64.b64encode(page.screenshot(clip=clip, type="png")).decode()
                    c = page.evaluate("([u, s]) => window.__contrast(u, s)", [f"data:image/png;base64,{bare}", a.scale])
                    contrast = c["report"]
                    qa["issues"] += c["issues"]
                qa["issues"] += [{"severity": "error", "type": "js_error", "field": None, "detail": e} for e in js_errors]
                page.close()

                files = []
                base = out / f"{job['name']}-{name}"
                pw_, ph_ = int.from_bytes(png[16:20], "big"), int.from_bytes(png[20:24], "big")
                if (pw_, ph_) != (w * a.scale, h * a.scale):
                    qa["issues"].append({"severity": "error", "type": "bad_size", "field": None, "detail": f"PNG is {pw_}x{ph_}, expected {w * a.scale}x{h * a.scale}"})
                if a.image_format != "jpg":
                    base.with_suffix(".png").write_bytes(png)
                    files.append(str(base.with_suffix(".png")))
                if jpg is not None:
                    d = jpeg_size(jpg)
                    if d != (w * a.scale, h * a.scale):
                        qa["issues"].append({"severity": "error", "type": "bad_size", "field": None, "detail": f"JPG is {d}, expected {w * a.scale}x{h * a.scale}"})
                    base.with_suffix(".jpg").write_bytes(jpg)
                    files.append(str(base.with_suffix(".jpg")))

                errors = [i for i in qa["issues"] if i["severity"] == "error"]
                warnings = [i for i in qa["issues"] if i["severity"] != "error"]
                ok = not errors and (not a.strict or not warnings)
                tag = "ERROR" if errors else "WARN " if warnings else "OK   "
                fitted = ", ".join(f"{x['field']} {x['scale']}" for x in qa.get("fitted", []))
                print(f"{tag} {job['template']:<17} {name:<9} {w * a.scale}x{h * a.scale}  {' '.join(files)}" + (f"  (shrunk: {fitted})" if fitted else ""))
                for i in qa["issues"]:
                    print(f"      {i['severity']}: {i['type']}" + (f" [{i['field']}]" if i.get("field") else "") + f" {i['detail']}")
                results.append({"template": job["template"], "format": name, "files": files, "html": job["html"], "width": w * a.scale,
                                "height": h * a.scale, "ok": ok, "fitted": qa.get("fitted", []), "contrast": contrast,
                                "layout": qa.get("layout", []), "colors": qa.get("colors"), "issues": qa["issues"]})
        browser.close()

    ok = all(r["ok"] for r in results)
    seconds = round(time.perf_counter() - t0, 1)
    print(f"{len(results)} image(s) in {seconds} s · {'no QA errors' if ok else 'QA errors: fix them, re-render and look at the image again'}")
    report = {"ok": ok, "seconds": seconds, "scale": a.scale, "browser": browser_name, "results": results}
    (out / f"{jobs[0]['name'] if len(jobs) == 1 else 'export'}.report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report))
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
