#!/usr/bin/env python3
"""
Turns the background of an image transparent and writes a PNG ready for `images.photo` or
`images.logo`.

Methods (--method auto tries them in this order and stops at the first that applies):
  alpha    the image already has real transparency: it is kept, only trimmed and checked
  checker  the generator painted a fake transparency checkerboard: both tile colors are removed
  key      flat or softly graded background: its color is modeled from the border, removed from
           the edges inwards, and the antialiased edge is unmixed (no colored fringe)
  ai       any other background (photos): segmentation model through rembg. Never chosen by auto,
           because it downloads a model; auto stops and says so

Usage:
  python3 scripts/cutout.py --input mascot-green.png --out /workspace/social-output/assets
  python3 scripts/cutout.py --input logo-white.png --trim --pad 4 --holes remove
  python3 scripts/cutout.py --input portrait.jpg --method ai

Outputs in --out: <name>-cutout.png, <name>-cutout.check.png (the result over white, black, gray
and magenta, to look at the edges) and <name>-cutout.report.json.

Dependencies are bootstrapped on every run (idempotent): numpy, scipy and Pillow (plus rembg with
--method ai) go into /workspace/.venv, or <cache>/venv outside the sandbox. Models go to
<cache>/models.

Exit codes: 0 ok · 1 usage, input or dependency error · 2 the cutout is not usable (the files are
still written when there is a result to inspect).
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
from pathlib import Path

BASE_DEPS = ["numpy>=1.24,<3", "scipy>=1.10,<2", "Pillow>=10,<14"]
AI_DEPS = ["rembg[cpu]>=2.0.60,<3"]


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--input", required=True, help="Image file (PNG, JPG, WEBP...).")
    p.add_argument("--out", default="social-output", help="Output folder.")
    p.add_argument("--name", help="Base name of the outputs (default: <input>-cutout).")
    p.add_argument("--method", default="auto", choices=["auto", "alpha", "checker", "key", "ai"])
    p.add_argument("--color", help="Background color #rrggbb for key (default: measured on the border).")
    p.add_argument("--tolerance", type=float, help="Color distance (0-255) still treated as background (default: from the noise).")
    p.add_argument("--holes", default="auto",
                   help="Background-colored areas enclosed by the subject: auto (remove on saturated keys and checkerboards, keep on white, gray or black), "
                        "keep, remove, or the numbers to remove as listed in the report (2,3).")
    p.add_argument("--despill", action="store_true", help="Also remove the green, blue or magenta light the key color reflects on the subject.")
    p.add_argument("--trim", action="store_true", help="Crop to the subject.")
    p.add_argument("--pad", type=float, default=0, help="Transparent margin after --trim, in %% of the longest side.")
    p.add_argument("--model", default="isnet-general-use", help="rembg model for --method ai.")
    p.add_argument("--cache-dir", help="Cache for the venv and the models.")
    p.error = lambda m: p.exit(1, f"error: {m}\n")  # argparse exits 2, which here means a failed cutout
    a = p.parse_args()
    if a.color:
        h = a.color.lstrip("#")
        try:
            a.color = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) if len(h) == 6 else p.error("--color must be #rrggbb")
        except ValueError:
            p.error("--color must be #rrggbb")
    if a.holes not in ("auto", "keep", "remove"):
        try:
            a.holes = {int(n) for n in a.holes.split(",")}
        except ValueError:
            p.error("--holes must be auto, keep, remove or numbers such as 2,3")
    if not 0 <= a.pad <= 100:
        p.error("--pad must be 0-100")
    return a


def default_cache() -> Path:
    if os.environ.get("SOCIAL_IMAGES_CACHE"):
        return Path(os.environ["SOCIAL_IMAGES_CACHE"])
    if Path("/workspace").is_dir():
        return Path("/workspace/.cache/social-images")
    return Path.home() / ".cache" / "social-images"


def bootstrap(cache: Path, ai: bool) -> None:
    """Imports the dependencies, or installs them into a venv and re-runs this script under it."""
    test = "import numpy, scipy.ndimage, PIL.Image" + ("; import rembg" if ai else "")
    try:
        exec(test, {})
        return
    except ImportError as e:
        missing = e
    if os.environ.get("SOCIAL_IMAGES_CUTOUT_BOOTSTRAPPED"):
        sys.exit(f"error: dependencies still missing after installing them into the venv: {missing}")
    venv = Path("/workspace/.venv") if Path("/workspace").is_dir() else cache / "venv"
    py = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    ready = py.exists() and subprocess.run([str(py), "-c", test], capture_output=True).returncode == 0
    if not ready:
        deps = BASE_DEPS + (AI_DEPS if ai else [])
        print(f"{missing}; installing {', '.join(deps)} into {venv}", file=sys.stderr)
        try:
            if not py.exists():
                subprocess.check_call([sys.executable, "-m", "venv", str(venv)])
            subprocess.check_call([str(py), "-m", "pip", "install", "--quiet", *deps])
        except (subprocess.CalledProcessError, OSError) as e:
            sys.exit(f"error: could not install the dependencies: {e}")
    os.environ["SOCIAL_IMAGES_CUTOUT_BOOTSTRAPPED"] = "1"
    if os.name == "nt":  # execv does not keep the console attached on Windows
        sys.exit(subprocess.call([str(py), *sys.argv]))
    os.execv(str(py), [str(py), *sys.argv])


class Unusable(Exception):
    """The image cannot be cut out with this method; the message says what to do."""


def hexa(c) -> str:
    return "#" + "".join(f"{int(round(min(255, max(0, v)))):02x}" for v in c)


def border_mask(np, h: int, w: int):
    t = max(2, round(min(h, w) * 0.015))
    m = np.zeros((h, w), bool)
    m[:t], m[-t:], m[:, :t], m[:, -t:] = True, True, True, True
    return m


def dominant(np, px, radius: float):
    """Most frequent color of px and the share of px within radius of it."""
    q = (px // 12).astype(np.int64)
    keys = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]
    vals, counts = np.unique(keys, return_counts=True)
    c = px[keys == vals[counts.argmax()]].mean(0)
    for _ in range(3):
        near = np.linalg.norm(px - c, axis=1) < radius
        c = np.median(px[near], axis=0) if near.any() else c
    return c, float((np.linalg.norm(px - c, axis=1) < radius).mean())


def find_checker(np, rgb, border):
    """Two neutral colors that cover the border and alternate along it in regular runs."""
    px = rgb[border]
    c1, s1 = dominant(np, px, 14)
    rest = px[np.linalg.norm(px - c1, axis=1) >= 14]
    if len(rest) < len(px) * 0.2:
        return None
    c2, s2 = dominant(np, rest, 14)
    s2 *= len(rest) / len(px)
    neutral = max(np.ptp(c1), np.ptp(c2)) < 14
    if not neutral or s1 < 0.25 or s2 < 0.2 or s1 + s2 < 0.7:
        return None
    # A checkerboard flips many times along an edge, with runs of similar length; a photo does not.
    for line in (rgb[2], rgb[-3], rgb[:, 2], rgb[:, -3]):
        near2 = np.linalg.norm(line - c2, axis=1) < np.linalg.norm(line - c1, axis=1)
        flips = np.flatnonzero(np.diff(near2.astype(int)))
        runs = np.diff(flips)
        runs = runs[runs > 2]
        if len(runs) >= 5 and np.mean(np.abs(runs - np.median(runs)) <= max(2, np.median(runs) * 0.2)) > 0.7:
            return c1, c2
    return None


def surface(np, rgb, mask):
    """Quadratic color surface fitted to the background pixels: follows gradients and vignettes."""
    h, w, _ = rgb.shape
    ys, xs = np.nonzero(mask)
    if len(ys) > 40000:
        pick = np.random.default_rng(0).choice(len(ys), 40000, replace=False)
        ys, xs = ys[pick], xs[pick]

    def basis(y, x):
        y, x = y / h - 0.5, x / w - 0.5
        return np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1)

    coef, *_ = np.linalg.lstsq(basis(ys.astype(float), xs.astype(float)), rgb[ys, xs], rcond=None)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return np.clip(basis(yy, xx) @ coef, 0, 255)


def connected_to_border(np, ndi, mask):
    labels, _ = ndi.label(mask)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    return np.isin(labels, edge[edge > 0]), labels


def unmix(np, ndi, rgb, bg_model, bg, radius: int, residual: float):
    """
    Alpha and clean color of the pixels next to the background. An antialiased pixel lies on the
    line between the background and a solid neighbor: alpha is its position on that line, and
    its color becomes the neighbor's, which is what removes the fringe.
    """
    h, w, _ = rgb.shape
    alpha = np.where(bg, 0.0, 1.0)
    out = rgb.copy()
    ys, xs = np.nonzero(ndi.binary_dilation(bg, iterations=radius) & ~bg)
    if not len(ys):
        return alpha, out
    base = bg_model[ys, xs]
    u = rgb[ys, xs] - base
    best = np.linalg.norm(u, axis=1)
    own = best.copy()
    color = rgb[ys, xs].copy()
    r = radius + 1
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if (dy or dx) and dy * dy + dx * dx <= r * r:
                ny, nx = np.clip(ys + dy, 0, h - 1), np.clip(xs + dx, 0, w - 1)
                n = rgb[ny, nx]
                v = n - base
                lv = np.linalg.norm(v, axis=1)
                along = (u * v).sum(1) / np.maximum(lv, 1e-6)
                off = np.sqrt(np.maximum(own ** 2 - along ** 2, 0))
                ok = ~bg[ny, nx] & (along > 0) & (off < residual) & (lv > best)
                best[ok], color[ok] = lv[ok], n[ok]
    a = np.clip(own / np.maximum(best, 1e-6), 0, 1)
    solid = a > 0.96
    a[solid] = 1
    color[solid] = rgb[ys, xs][solid]
    alpha[ys, xs], out[ys, xs] = a, color
    return alpha, out


def unmix_lossy(np, ndi, rgb, bg_model, bg, radius: int):
    """
    Same idea for compressed images, where edge pixels leave the line because their color was
    smeared: the solid color comes from the core of the subject, beyond the smeared band, and
    alpha is the projection on the line to it. Strands too thin to have a core use the strongest
    pixel nearby.
    """
    alpha = np.where(bg, 0.0, 1.0)
    out = rgb.copy()
    depth = ndi.distance_transform_edt(~bg)
    band = ~bg & (depth <= radius)
    core = depth > radius
    ys, xs = np.nonzero(band)
    if not len(ys):
        return alpha, out
    contrast = np.linalg.norm(rgb - bg_model, axis=2)
    solid = rgb.copy()
    if core.any():
        d, idx = ndi.distance_transform_edt(~core, return_indices=True)
        solid = rgb[idx[0], idx[1]]
        thin = d > radius + 1.5
    else:
        thin = np.ones(bg.shape, bool)
    # Strongest pixel in the window, for thin parts.
    size = 2 * radius + 1
    peak = ndi.maximum_filter(contrast, size=size)
    py, px = np.nonzero((contrast >= peak - 1e-9) & ~bg)
    marks = np.ones(bg.shape, bool)
    marks[py, px] = False
    pidx = ndi.distance_transform_edt(marks, return_distances=False, return_indices=True)
    solid = np.where(thin[..., None], rgb[pidx[0], pidx[1]], solid)

    base, f, c = bg_model[ys, xs], solid[ys, xs], rgb[ys, xs]
    v = f - base
    # Luma keeps full resolution in JPG and WEBP while chroma is halved, so luma weighs more.
    luma = np.array([0.299, 0.587, 0.114])
    vy, cy = v @ luma, (c - base) @ luma
    vc, cc = v - vy[:, None], (c - base) - cy[:, None]
    k = 0.15
    a = (cy * vy + k * (cc * vc).sum(1)) / np.maximum(vy * vy + k * (vc * vc).sum(1), 1e-6)
    a = np.clip((a - 0.06) / 0.88, 0, 1)
    # Different color but as far from the background as the core: another solid part (an outline).
    a = np.where(contrast[ys, xs] > 0.95 * np.linalg.norm(v, axis=1), 1.0, a)
    keep = (a > 0.96) & (depth[ys, xs] > radius / 2)
    alpha[ys, xs] = a
    out[ys, xs] = np.where(keep[:, None], c, f)
    return alpha, out


def cut_color(np, ndi, rgb, a, border, checker, info, issues):
    """Methods key and checker."""
    h, w, _ = rgb.shape
    if checker:
        c1, c2 = checker
        axis = c2 - c1
        t = np.clip(((rgb - c1) @ axis) / max(float(axis @ axis), 1e-6), 0, 1)
        model = c1 + t[..., None] * axis
        info["background"] = [hexa(c1), hexa(c2)]
        key = (c1 + c2) / 2
    else:
        if a.color:
            key = np.array(a.color, float)
            share = float((np.linalg.norm(rgb[border] - key, axis=1) < 45).mean())
        else:
            key, share = dominant(np, rgb[border], 45)
        info["background"], info["border_match"] = hexa(key), round(share, 3)
        if share < 0.5:
            raise Unusable(f"not_flat: only {share:.0%} of the border matches one color ({hexa(key)}). Generate the image again on a flat key color, "
                           "or run --method ai")
        model = surface(np, rgb, border & (np.linalg.norm(rgb - key, axis=2) < 45))
    dist = np.linalg.norm(rgb - model, axis=2)
    near = border & (dist < 45)
    noise = float(np.percentile(dist[near], 95)) if near.any() else 0.0
    tol = a.tolerance if a.tolerance is not None else min(40.0, max(8.0, noise * 1.6))
    if not checker:  # refit on the whole background once it is known
        bg, _ = connected_to_border(np, ndi, dist < tol)
        if bg.mean() > 0.02:
            model = surface(np, rgb, bg)
            dist = np.linalg.norm(rgb - model, axis=2)
            noise = float(np.percentile(dist[bg], 95))
            if a.tolerance is None:
                tol = min(40.0, max(8.0, noise * 1.6))
    # JPG and lossy WEBP smear color around the subject, also after being saved again as PNG:
    # compare the background close to the subject with the background far from it.
    away = ndi.distance_transform_edt(dist < 60)
    ring, far = (away > 4) & (away <= 9), away > 24
    halo = float(np.percentile(dist[ring], 90)) if ring.any() else 0.0
    lossy = halo > (float(np.percentile(dist[far], 90)) if far.any() else noise) + 3
    if lossy and a.tolerance is None:
        tol = min(40.0, max(tol, halo * 1.5))
    info["noise"], info["tolerance"], info["lossy"] = round(noise, 1), round(tol, 1), lossy

    like_bg = dist < tol
    bg, labels = connected_to_border(np, ndi, like_bg)
    saturated = float(np.ptp(key)) > 90
    info["key_saturated"] = saturated

    # Enclosed areas with the background color: the hole of a mug handle, or the white of an eye.
    min_area = max(12, h * w * 0.00004)
    counts = np.bincount(labels.ravel())
    outer = np.unique(labels[bg])
    inside = [int(i) for i in np.setdiff1d(np.flatnonzero(counts >= min_area), outer) if i]
    removed, kept = [], []
    boxes = ndi.find_objects(labels)
    if isinstance(a.holes, set) and not a.holes <= set(range(1, len(inside) + 1)):
        issues.append(("error", "bad_hole", f"--holes {sorted(a.holes)}: this image has {len(inside)} enclosed area(s)"))
    for number, i in enumerate(inside, 1):
        m = labels[boxes[i - 1]] == i
        take = a.holes == "remove" or (isinstance(a.holes, set) and number in a.holes)
        if a.holes == "auto":
            take = saturated
            if checker:  # only when both tile colors are there; a plain white area is the subject's
                px = rgb[boxes[i - 1]][m]
                second = (np.linalg.norm(px - checker[1], axis=1) < np.linalg.norm(px - checker[0], axis=1)).mean()
                take = 0.15 < second < 0.85
        sl = boxes[i - 1]
        entry = {"n": number, "x": int(sl[1].start), "y": int(sl[0].start), "width": int(sl[1].stop - sl[1].start), "height": int(sl[0].stop - sl[0].start), "pixels": int(counts[i])}
        (removed if take else kept).append(entry)
        if take:
            bg |= labels == i
    info["holes_removed"], info["holes_kept"] = removed[:20], kept[:20]
    if kept and a.holes == "auto":
        where = "; ".join(f"{e['n']}: {e['width']}x{e['height']} px at x={e['x']}, y={e['y']}" for e in kept[:8])
        issues.append(("warning", "holes_kept", f"{len(kept)} enclosed area(s) with the background color were kept ({where}). "
                       "If some are gaps, run again with --holes and their numbers, or --holes remove for all"))

    # Specks of noise left alone in the background are not subject.
    fg_labels, n = ndi.label(~bg)
    if n > 1:
        sizes = np.bincount(fg_labels.ravel())
        small = np.flatnonzero(sizes < max(12, h * w * 0.00002))
        small = small[small > 0]
        if len(small):
            peak = np.asarray(ndi.maximum(dist, fg_labels, small))
            bg |= np.isin(fg_labels, small[peak < max(3 * tol, 40)])

    # The color under an edge pixel is the one of the nearest background pixel.
    if checker:
        idx = ndi.distance_transform_edt(~bg, return_distances=False, return_indices=True) if bg.any() else None
        model = model[idx[0], idx[1]] if idx is not None else model
    radius = max(2, min(6, round(min(h, w) / 400)))
    if lossy:
        alpha, out = unmix_lossy(np, ndi, rgb, model, bg, radius + 2)
    else:
        alpha, out = unmix(np, ndi, rgb, model, bg, radius, residual=max(14.0, tol))
    info["edge_radius"] = radius + 2 * lossy

    if a.despill and not saturated:
        issues.append(("warning", "despill_ignored", "--despill needs a saturated key color"))
    if saturated and (a.despill or lossy):  # compressed edges always; the whole subject on request
        hi = key > key.mean()
        excess = np.maximum(out[..., hi].min(-1) - out[..., ~hi].max(-1), 0)
        if not a.despill:
            excess[ndi.distance_transform_edt(~bg) > radius + 2] = 0
        out[..., hi] -= excess[..., None]
    return alpha, out


def cut_ai(np, img, a, cache, info):
    os.environ.setdefault("U2NET_HOME", str(cache / "models"))
    from rembg import new_session, remove
    try:
        session = new_session(a.model)
        mask = remove(img.convert("RGB"), session=session, only_mask=True, post_process_mask=False)
    except Exception as e:  # noqa: BLE001
        sys.exit(f"error: rembg failed with model {a.model}: {type(e).__name__}: {e}")
    info["model"] = a.model
    alpha = np.asarray(mask.convert("L"), float) / 255
    alpha = np.clip((alpha - 0.04) / 0.92, 0, 1)
    return alpha


def clean_edge(np, ndi, rgb, alpha):
    """Colors semi-transparent pixels with the nearest solid ones, so the old background does not show."""
    solid = alpha > 0.95
    if not solid.any():
        return rgb
    d, idx = ndi.distance_transform_edt(~solid, return_indices=True)
    out = rgb.copy()
    m = (alpha > 0) & ~solid & (d < 12)
    out[m] = rgb[idx[0][m], idx[1][m]]
    return out


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    a = parse_args()
    cache = Path(a.cache_dir).resolve() if a.cache_dir else default_cache()
    src = Path(a.input)
    if not src.is_file():
        sys.exit(f"error: input not found: {a.input}")
    bootstrap(cache, a.method == "ai")
    import numpy as np
    from PIL import Image, ImageOps
    from scipy import ndimage as ndi

    t0 = time.perf_counter()
    try:
        img = ImageOps.exif_transpose(Image.open(src)).convert("RGBA")
    except Exception as e:  # noqa: BLE001
        sys.exit(f"error: cannot read {a.input}: {e}")
    data = np.asarray(img, np.float64)
    rgb, alpha0 = data[..., :3], data[..., 3] / 255
    h, w = alpha0.shape
    if min(h, w) < 16:
        sys.exit(f"error: image too small ({w}x{h})")
    border = border_mask(np, h, w)
    info: dict = {"input": src.name, "size": [w, h]}
    issues: list = []
    out = Path(a.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    name = a.name or f"{src.stem}-cutout"

    def finish(files) -> int:
        errors = [i for i in issues if i[0] == "error"]
        report = {"ok": not errors, **info, "seconds": round(time.perf_counter() - t0, 2),
                  "issues": [{"severity": s, "type": t, "detail": d} for s, t, d in issues], "files": files}
        rp = out / f"{name}.report.json"
        report["files"] = [*files, str(rp)]
        rp.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
        for s, t, d in issues:
            print(f"  {s}: {t}: {d}")
        print(f"{'FAILED' if errors else 'OK'}: {src.name} · method {info.get('method')} · {report['seconds']} s" + (f" · {files[0]}" if files else ""))
        print(json.dumps(report, ensure_ascii=False))
        return 2 if errors else 0

    has_alpha = float((alpha0 < 0.04).mean()) > 0.01
    method = a.method
    checker = None
    if method == "auto" and has_alpha:
        method = "alpha"
    if method in ("auto", "checker"):
        checker = find_checker(np, rgb, border)
        if method == "checker" and checker is None:
            info["method"] = "checker"
            issues.append(("error", "no_checker", "No checkerboard found along the border; use --method key or ai"))
            return finish([])
        method = "checker" if checker else "key"
    info["method"] = method

    if method == "alpha":
        if not has_alpha:
            issues.append(("error", "no_alpha", "The image has no transparent pixels; use --method auto"))
            return finish([])
        alpha, color = alpha0, rgb
    elif method == "ai":
        alpha = cut_ai(np, img, a, cache, info)
        color = clean_edge(np, ndi, rgb, alpha)
    else:
        if has_alpha:  # an explicit key on an image with alpha: judge it over the key color
            back = np.array(a.color or (255, 255, 255), float)
            rgb = rgb * alpha0[..., None] + back * (1 - alpha0[..., None])
        try:
            alpha, color = cut_color(np, ndi, rgb, a, border, checker, info, issues)
        except Unusable as e:
            kind, detail = str(e).split(": ", 1)
            issues.append(("error", kind, detail))
            return finish([])

    # Checks on the result.
    solid, clear = float((alpha > 0.95).mean()), float((alpha < 0.05).mean())
    info["opaque"], info["transparent"], info["semi"] = round(solid, 4), round(clear, 4), round(1 - solid - clear, 4)
    if clear < 0.01:
        issues.append(("error", "nothing_removed", "Less than 1 % of the image became transparent"))
    if solid < 0.005:
        issues.append(("error", "subject_lost", "Less than 0.5 % of the image is still opaque: the subject has the background color. Use another key color or --method ai"))
    sides = {"top": alpha[0], "bottom": alpha[-1], "left": alpha[:, 0], "right": alpha[:, -1]}
    touching = {k: round(float((v > 0.5).mean()), 3) for k, v in sides.items() if (v > 0.5).mean() > 0.01}
    info["touches"] = touching
    if touching:
        issues.append(("warning", "touches_edge", "The subject reaches the " + ", ".join(f"{k} ({v:.0%})" for k, v in touching.items()) +
                       " edge: it is cropped there, or background was left. Look at the check image"))
    parts, n = ndi.label(alpha > 0.5)
    if n:
        sizes = np.sort(np.bincount(parts.ravel())[1:])[::-1]
        info["parts"] = int((sizes > max(12, h * w * 0.00002)).sum())
    if 1 - solid - clear > 0.15:
        issues.append(("warning", "soft_result", f"{1 - solid - clear:.0%} of the image is semi-transparent: shadow, glow, glass or an unsure mask"))

    rgba = np.dstack([color, alpha * 255])
    rgba[alpha <= 0.004] = 0
    result = Image.fromarray(np.clip(np.rint(rgba), 0, 255).astype(np.uint8), "RGBA")
    if a.trim and solid >= 0.005:
        box = result.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
        info["trim_box"] = list(box)
        result = result.crop(box)
        m = round(max(result.size) * a.pad / 100)
        if m:
            result = ImageOps.expand(result, m, (0, 0, 0, 0))
    info["output_size"] = list(result.size)

    files = [out / f"{name}.png", out / f"{name}.check.png"]
    result.save(files[0], optimize=True)
    thumb = result.copy()
    thumb.thumbnail((700, 700), Image.LANCZOS)
    sheet = Image.new("RGB", (thumb.width * 2, thumb.height * 2))
    for i, c in enumerate(["#ffffff", "#000000", "#808080", "#ff00ff"]):
        tile = Image.new("RGBA", thumb.size, c)
        tile.alpha_composite(thumb)
        sheet.paste(tile.convert("RGB"), (thumb.width * (i % 2), thumb.height * (i // 2)))
    sheet.save(files[1])
    return finish([str(f) for f in files])


if __name__ == "__main__":
    sys.exit(main())
