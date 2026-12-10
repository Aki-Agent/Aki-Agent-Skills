"""Render full-page cover art as a PNG with Pillow and the bundled OFL fonts.

Each cover is a fixed design: every text element has a reserved box and the
font size shrinks until the wrapped text fits that box, so long titles never
overflow or distort the layout. The PNG is placed behind the first page of the
DOCX, so it looks identical in Word, LibreOffice and web viewers.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

FONT_DIR = Path(__file__).resolve().parent.parent / "fonts"
FONTS = {
    "serif": "DMSerifDisplay-Regular.ttf",
    "serif_italic": "DMSerifDisplay-Italic.ttf",
    "light": "Poppins-Light.ttf",
    "regular": "Poppins-Regular.ttf",
    "medium": "Poppins-Medium.ttf",
    "semibold": "Poppins-SemiBold.ttf",
    "bold": "Poppins-Bold.ttf",
}
DPI = 200


def _pillow():
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "--user", "Pillow>=10,<13"], check=True)
        from PIL import Image, ImageDraw, ImageFont
    return Image, ImageDraw, ImageFont


Image, ImageDraw, ImageFont = _pillow()


def rgb(color: str) -> tuple[int, int, int]:
    return tuple(int(color[i:i + 2], 16) for i in (0, 2, 4))


def mix(a: str, b: str, weight: float) -> tuple[int, int, int]:
    ca, cb = rgb(a), rgb(b)
    return tuple(round(x + (y - x) * weight) for x, y in zip(ca, cb))


def font(name: str, size: float):
    path = FONT_DIR / FONTS[name]
    if not path.is_file():
        raise FileNotFoundError(f"Bundled font missing: {path}")
    return ImageFont.truetype(str(path), max(8, round(size)))


def wrap(draw, text: str, face, max_width: float) -> list[str]:
    lines, current = [], ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if not current or draw.textlength(trial, font=face) <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def fit(draw, text: str, face_name: str, box_w: float, box_h: float, start: float,
        minimum: float, leading: float = 1.12, max_lines: int = 4):
    """Largest font size whose wrapped text fits box_w x box_h and max_lines."""
    size = start
    while True:
        face = font(face_name, size)
        lines = wrap(draw, text, face, box_w)
        widest = max((draw.textlength(line, font=face) for line in lines), default=0)
        height = len(lines) * size * leading
        if (len(lines) <= max_lines and widest <= box_w and height <= box_h) or size <= minimum:
            if size <= minimum and len(lines) > max_lines:
                lines = lines[:max_lines]
                lines[-1] = lines[-1].rstrip(" .,;:") + "…"
            return face, lines, size * leading
        size *= 0.94


def text_block(draw, lines, face, line_h, x, y, fill, align="left", box_w=0.0) -> float:
    """Draw lines from top y; returns the bottom y."""
    for line in lines:
        if align == "center":
            lx = x + (box_w - draw.textlength(line, font=face)) / 2
        elif align == "right":
            lx = x + box_w - draw.textlength(line, font=face)
        else:
            lx = x
        draw.text((lx, y), line, font=face, fill=fill)
        y += line_h
    return y


def tracked(draw, text: str, face, x, y, fill, tracking: float, align="left", box_w=0.0) -> None:
    """Uppercase label with letter spacing."""
    text = text.upper()
    widths = [draw.textlength(ch, font=face) for ch in text]
    total = sum(widths) + tracking * max(len(text) - 1, 0)
    if align == "center":
        x = x + (box_w - total) / 2
    elif align == "right":
        x = x + box_w - total
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=face, fill=fill)
        x += w + tracking


def gradient(size, top_left, bottom_right):
    """Smooth diagonal gradient between two RGB colors."""
    w, h = size
    small = Image.new("RGB", (2, 2))
    small.putpixel((0, 0), top_left)
    small.putpixel((1, 1), bottom_right)
    middle = tuple((a + b) // 2 for a, b in zip(top_left, bottom_right))
    small.putpixel((1, 0), middle)
    small.putpixel((0, 1), middle)
    return small.resize((w, h), Image.BILINEAR)


def paste_logo(canvas, logo_path, box, align="left", plate=None):
    if not logo_path:
        return
    x, y, bw, bh = [round(v) for v in box]
    logo = Image.open(logo_path).convert("RGBA")
    logo.thumbnail((bw, bh), Image.LANCZOS)
    if align == "center":
        x += (bw - logo.width) // 2
    elif align == "right":
        x += bw - logo.width
    y += (bh - logo.height) // 2
    if plate:
        pad = round(bh * 0.18)
        layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        ImageDraw.Draw(layer).rounded_rectangle(
            (x - pad, y - pad, x + logo.width + pad, y + logo.height + pad), radius=pad, fill=plate)
        canvas.alpha_composite(layer)
    canvas.alpha_composite(logo, (x, y))


def overlay(canvas, draw_fn):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer))
    canvas.alpha_composite(layer)


# ----------------------------------------------------------------- designs


def band(c, d, W, H, t, f, logo):
    accent, dark = rgb(t["accent"]), mix(t["accent"], "000000", 0.55)
    light = mix(t["accent"], "FFFFFF", 0.78)
    band_img = gradient((W, round(H * 0.62)), mix(t["accent"], "FFFFFF", 0.08), dark)
    mask = Image.new("L", band_img.size, 0)
    ImageDraw.Draw(mask).polygon([(0, 0), (W, 0), (W, H * 0.53), (0, H * 0.62)], fill=255)
    c.paste(band_img, (0, 0), mask)
    overlay(c, lambda o: (
        o.ellipse((W * 0.52, -H * 0.10, W * 1.25, H * 0.32), outline=(255, 255, 255, 34), width=round(W * 0.012)),
        o.ellipse((W * 0.70, H * 0.05, W * 1.10, H * 0.28), fill=(255, 255, 255, 18)),
        o.ellipse((-W * 0.20, H * 0.36, W * 0.18, H * 0.62), outline=(255, 255, 255, 22), width=round(W * 0.006)),
    ))
    d = ImageDraw.Draw(c)
    left, box_w = W * 0.09, W * 0.80
    if f["organization"]:
        tracked(d, f["organization"], font("medium", W * 0.016), left, H * 0.075, light, W * 0.006)
    face, lines, lh = fit(d, f["title"], "serif", box_w, H * 0.22, W * 0.088, W * 0.040)
    sub_face, sub_lines, sub_lh = (None, [], 0)
    if f["subtitle"]:
        sub_face, sub_lines, sub_lh = fit(d, f["subtitle"], "light", box_w, H * 0.07, W * 0.026, W * 0.018, 1.35, 2)
    block = len(lines) * lh + (H * 0.022 + len(sub_lines) * sub_lh if sub_lines else 0)
    y = H * 0.46 - block
    y = text_block(d, lines, face, lh, left, y, (255, 255, 255))
    if sub_lines:
        text_block(d, sub_lines, sub_face, sub_lh, left, y + H * 0.022, light)
    d.rectangle((left, H * 0.735, left + W * 0.07, H * 0.735 + W * 0.005), fill=accent)
    if f["author"]:
        a_face, a_lines, a_lh = fit(d, f["author"], "semibold", W * 0.55, H * 0.06, W * 0.024, W * 0.016, 1.3, 2)
        text_block(d, a_lines, a_face, a_lh, left, H * 0.755, rgb(t["text"]))
    if f["date"]:
        d.text((left, H * 0.83), f["date"], font=font("regular", W * 0.019), fill=rgb(t["muted"]))
    paste_logo(c, logo, (W * 0.66, H * 0.755, W * 0.25, H * 0.07), "right")


def sidebar(c, d, W, H, t, f, logo):
    panel_w = round(W * 0.36)
    panel = gradient((panel_w, H), mix(t["accent"], "FFFFFF", 0.06), mix(t["accent"], "000000", 0.55))
    c.paste(panel, (0, 0))
    step = round(W * 0.028)
    overlay(c, lambda o: [o.line((x, 0, x - H * 0.55, H * 0.55), fill=(255, 255, 255, 16), width=2)
                          for x in range(0, panel_w + round(H * 0.55), step)])
    overlay(c, lambda o: o.rectangle((panel_w, 0, W, H), fill=(255, 255, 255, 255)))
    d = ImageDraw.Draw(c)
    light = mix(t["accent"], "FFFFFF", 0.80)
    pad = W * 0.06
    if f["organization"]:
        o_face, o_lines, o_lh = fit(d, f["organization"].upper(), "semibold", panel_w - 2 * pad, H * 0.08, W * 0.020, W * 0.013, 1.3, 3)
        text_block(d, o_lines, o_face, o_lh, pad, H * 0.80, light)
    if f["date"]:
        d.text((pad, H * 0.885), f["date"], font=font("regular", W * 0.019), fill=(255, 255, 255))
    left, box_w = W * 0.43, W * 0.49
    paste_logo(c, logo, (left, H * 0.07, W * 0.24, H * 0.07), "left")
    d.rectangle((left, H * 0.255, left + W * 0.06, H * 0.255 + W * 0.006), fill=rgb(t["accent"]))
    face, lines, lh = fit(d, f["title"], "serif", box_w, H * 0.30, W * 0.074, W * 0.034, 1.12, 5)
    y = text_block(d, lines, face, lh, left, H * 0.285, rgb(t["text"]))
    if f["subtitle"]:
        s_face, s_lines, s_lh = fit(d, f["subtitle"], "light", box_w, H * 0.10, W * 0.024, W * 0.016, 1.4, 3)
        text_block(d, s_lines, s_face, s_lh, left, y + H * 0.025, rgb(t["muted"]))
    if f["author"]:
        d.line((left, H * 0.855, left + box_w, H * 0.855), fill=mix(t["muted"], "FFFFFF", 0.7), width=2)
        a_face, a_lines, a_lh = fit(d, f["author"], "semibold", box_w, H * 0.05, W * 0.021, W * 0.015, 1.3, 2)
        text_block(d, a_lines, a_face, a_lh, left, H * 0.872, rgb(t["text"]))


def classic(c, d, W, H, t, f, logo):
    c.paste(Image.new("RGB", (W, H), (250, 248, 243)), (0, 0))
    d = ImageDraw.Draw(c)
    accent = mix(t["accent"], "000000", 0.10)
    outer, inner = W * 0.055, W * 0.068
    d.rectangle((outer, outer, W - outer, H - outer), outline=accent, width=round(W * 0.0035))
    d.rectangle((inner, inner, W - inner, H - inner), outline=accent, width=max(1, round(W * 0.0012)))
    box_x, box_w = W * 0.15, W * 0.70
    cx = W / 2

    def ornament(y):
        r = W * 0.009
        d.polygon([(cx, y - r), (cx + r, y), (cx, y + r), (cx - r, y)], fill=accent)
        d.line((cx - W * 0.16, y, cx - r * 2.2, y), fill=accent, width=2)
        d.line((cx + r * 2.2, y, cx + W * 0.16, y), fill=accent, width=2)

    paste_logo(c, logo, (box_x, H * 0.10, box_w, H * 0.065), "center")
    if f["organization"]:
        tracked(d, f["organization"], font("medium", W * 0.016), box_x, H * 0.20, rgb(t["muted"]), W * 0.007, "center", box_w)
    ornament(H * 0.27)
    face, lines, lh = fit(d, f["title"], "serif", box_w, H * 0.25, W * 0.080, W * 0.038, 1.14, 4)
    y = H * 0.415 - len(lines) * lh / 2
    y = text_block(d, lines, face, lh, box_x, y, accent, "center", box_w)
    if f["subtitle"]:
        s_face, s_lines, s_lh = fit(d, f["subtitle"], "serif_italic", box_w, H * 0.09, W * 0.030, W * 0.020, 1.3, 3)
        y = text_block(d, s_lines, s_face, s_lh, box_x, y + H * 0.02, rgb(t["muted"]), "center", box_w)
    ornament(max(y + H * 0.04, H * 0.60))
    if f["author"]:
        a_face, a_lines, a_lh = fit(d, f["author"], "semibold", box_w, H * 0.05, W * 0.021, W * 0.015, 1.3, 2)
        text_block(d, a_lines, a_face, a_lh, box_x, H * 0.80, rgb(t["text"]), "center", box_w)
    if f["date"]:
        date_face = font("regular", W * 0.018)
        d.text((cx - d.textlength(f["date"], font=date_face) / 2, H * 0.86), f["date"], font=date_face, fill=rgb(t["muted"]))


def minimal(c, d, W, H, t, f, logo):
    overlay(c, lambda o: o.ellipse((W * 0.62, -H * 0.06, W * 1.38, H * 0.48), fill=(*mix(t["accent"], "FFFFFF", 0.90), 255)))
    overlay(c, lambda o: o.ellipse((W * 0.80, H * 0.30, W * 1.06, H * 0.48), fill=(*mix(t["accent"], "FFFFFF", 0.70), 255)))
    d = ImageDraw.Draw(c)
    left, box_w = W * 0.09, W * 0.80
    sq = W * 0.032
    d.rectangle((left, H * 0.075, left + sq, H * 0.075 + sq), fill=rgb(t["accent"]))
    if f["organization"]:
        tracked(d, f["organization"], font("semibold", W * 0.016), left + sq * 1.6, H * 0.075 + sq * 0.12, rgb(t["text"]), W * 0.006)
    paste_logo(c, logo, (left, H * 0.13, W * 0.24, H * 0.06), "left")
    face, lines, lh = fit(d, f["title"], "semibold", box_w, H * 0.34, W * 0.100, W * 0.042, 1.08, 5)
    sub = fit(d, f["subtitle"], "light", box_w * 0.85, H * 0.09, W * 0.027, W * 0.018, 1.4, 3) if f["subtitle"] else (None, [], 0)
    block = len(lines) * lh + (H * 0.02 + len(sub[1]) * sub[2] if sub[1] else 0)
    y = H * 0.80 - block
    d.rectangle((left, y - H * 0.035, left + W * 0.10, y - H * 0.035 + W * 0.006), fill=rgb(t["accent"]))
    y = text_block(d, lines, face, lh, left, y, rgb(t["text"]))
    if sub[1]:
        text_block(d, sub[1], sub[0], sub[2], left, y + H * 0.02, rgb(t["muted"]))
    d.line((left, H * 0.875, W - left, H * 0.875), fill=mix(t["muted"], "FFFFFF", 0.75), width=2)
    meta_face = font("regular", W * 0.017)
    if f["author"]:
        a_face, a_lines, a_lh = fit(d, f["author"], "regular", box_w * 0.6, H * 0.05, W * 0.017, W * 0.013, 1.3, 2)
        text_block(d, a_lines, a_face, a_lh, left, H * 0.89, rgb(t["text"]))
    if f["date"]:
        d.text((W - left - d.textlength(f["date"], font=meta_face), H * 0.89), f["date"], font=meta_face, fill=rgb(t["muted"]))


def frame(c, d, W, H, t, f, logo):
    deep, dark = mix(t["accent"], "000000", 0.72), mix(t["accent"], "000000", 0.42)
    c.paste(gradient((W, H), dark, deep), (0, 0))
    gap = W * 0.045
    overlay(c, lambda o: [o.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(255, 255, 255, 22))
                          for x in [gap * i for i in range(1, int(W / gap) + 1)]
                          for y in [gap * j for j in range(1, int(H / gap) + 1)]])
    light = mix(t["accent"], "FFFFFF", 0.72)
    inset = W * 0.07
    overlay(c, lambda o: (
        o.rectangle((inset, inset, W - inset, H - inset), outline=(*light, 200), width=round(W * 0.0025)),
        o.rectangle((inset * 1.25, inset * 1.25, W - inset * 1.25, H - inset * 1.25), outline=(*light, 70), width=max(1, round(W * 0.001))),
    ))
    d = ImageDraw.Draw(c)
    corner = W * 0.018
    for x, y in ((inset, inset), (W - inset, inset), (inset, H - inset), (W - inset, H - inset)):
        d.rectangle((x - corner / 2, y - corner / 2, x + corner / 2, y + corner / 2), fill=light)
    box_x, box_w = W * 0.16, W * 0.68
    paste_logo(c, logo, (box_x, H * 0.12, box_w, H * 0.06), "center", plate=(255, 255, 255, 235))
    if f["organization"]:
        tracked(d, f["organization"], font("medium", W * 0.016), box_x, H * 0.27, light, W * 0.008, "center", box_w)
    face, lines, lh = fit(d, f["title"], "serif", box_w, H * 0.26, W * 0.082, W * 0.038, 1.14, 4)
    y = H * 0.44 - len(lines) * lh / 2
    y = text_block(d, lines, face, lh, box_x, y, (255, 255, 255), "center", box_w)
    rule_y = y + H * 0.025
    d.line((W / 2 - W * 0.05, rule_y, W / 2 + W * 0.05, rule_y), fill=light, width=round(W * 0.003))
    if f["subtitle"]:
        s_face, s_lines, s_lh = fit(d, f["subtitle"], "light", box_w, H * 0.09, W * 0.025, W * 0.017, 1.4, 3)
        text_block(d, s_lines, s_face, s_lh, box_x, rule_y + H * 0.03, light, "center", box_w)
    if f["author"]:
        a_face, a_lines, a_lh = fit(d, f["author"], "semibold", box_w, H * 0.05, W * 0.020, W * 0.015, 1.3, 2)
        text_block(d, a_lines, a_face, a_lh, box_x, H * 0.80, (255, 255, 255), "center", box_w)
    if f["date"]:
        date_face = font("regular", W * 0.018)
        d.text((W / 2 - d.textlength(f["date"], font=date_face) / 2, H * 0.855), f["date"], font=date_face, fill=light)


DESIGNS = {"band": band, "sidebar": sidebar, "classic": classic, "minimal": minimal, "frame": frame}


def render_cover(style: str, theme: dict, fields: dict, page_twips: tuple[int, int], output: Path,
                 logo: Path | None = None) -> Path:
    """Write the cover PNG for a page size given in twips (1/1440 in)."""
    if style not in DESIGNS:
        raise ValueError(f"Unknown cover style {style!r}; valid: {', '.join(DESIGNS)}")
    W = round(page_twips[0] / 1440 * DPI)
    H = round(page_twips[1] / 1440 * DPI)
    canvas = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    values = {key: (fields.get(key) or "").strip() for key in ("title", "subtitle", "author", "organization", "date")}
    DESIGNS[style](canvas, ImageDraw.Draw(canvas), W, H, theme, values, logo)
    output.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(output, "PNG", optimize=True, dpi=(DPI, DPI))
    return output
