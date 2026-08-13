"""Unify homepage 示例作品 thumbs onto one studio field (same plate as hub banners)."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PRESETS = ROOT / "covers-v2" / "presets"
OUT = PRESETS / "examples-mosaic.png"

STUDIO = (247, 247, 246)
W, H = 1432, 560
PAD = 28
FLOOR = 36
FILES = [
    (PRESETS / "ai-video-3.png", "person"),
    (PRESETS / "ai-video-16.png", "cat"),
    (PRESETS / "ai-video-2.png", "mecha"),
]


def open_rgb(path: Path) -> Image.Image:
    im = Image.open(path)
    if im.mode in ("RGBA", "LA"):
        bg = Image.new("RGB", im.size, STUDIO)
        bg.paste(im, mask=im.split()[-1])
        return bg
    return im.convert("RGB")


def nonwhite_bbox(im: Image.Image, thresh: int = 246) -> tuple[int, int, int, int]:
    px = im.load()
    w, h = im.size
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            if r < thresh or g < thresh or b < thresh:
                if x < minx:
                    minx = x
                if y < miny:
                    miny = y
                if x > maxx:
                    maxx = x
                if y > maxy:
                    maxy = y
    if maxx < 0:
        return 0, 0, w, h
    return minx, miny, maxx + 1, maxy + 1


def ginger_bbox(im: Image.Image) -> tuple[int, int, int, int]:
    """Cat sits low; find ginger fur + dark collar, then pad to keep white muzzle/paws."""
    px = im.load()
    w, h = im.size
    minx, miny, maxx, maxy = w, h, -1, -1
    y0 = int(h * 0.22)
    for y in range(y0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            ginger = r > 130 and r > g + 12 and r > b + 20 and g > 55
            collar = y > h * 0.45 and r < 70 and g < 70 and b < 70 and (r + g + b) > 40
            if ginger or collar:
                if x < minx:
                    minx = x
                if y < miny:
                    miny = y
                if x > maxx:
                    maxx = x
                if y > maxy:
                    maxy = y
    if maxx < 0:
        return 0, int(h * 0.35), w, h
    bw, bh = maxx - minx + 1, maxy - miny + 1
    pad_x = int(bw * 0.18)
    pad_y = int(bh * 0.16)
    return (
        max(0, minx - pad_x),
        max(0, miny - pad_y),
        min(w, maxx + 1 + pad_x),
        min(h, maxy + 1 + pad_y),
    )


def pad_bbox(box: tuple[int, int, int, int], im: Image.Image, frac: float) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    px = int(max(bw * frac, im.width * 0.02))
    py = int(max(bh * frac, im.height * 0.02))
    return (
        max(0, x0 - px),
        max(0, y0 - py),
        min(im.width, x1 + px),
        min(im.height, y1 + py),
    )


def vignette_mask(size: tuple[int, int]) -> Image.Image:
    """Soft oval so leftover paper dissolves into the shared studio plate."""
    w, h = size
    m = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(m)
    inset_x = int(w * 0.04)
    inset_y = int(h * 0.03)
    draw.ellipse([inset_x, inset_y, w - 1 - inset_x, h - 1 - inset_y], fill=255)
    blur = max(12, min(w, h) // 10)
    return m.filter(ImageFilter.GaussianBlur(radius=blur))


def subject_crop(im: Image.Image, kind: str) -> Image.Image:
    if kind == "cat":
        box = ginger_bbox(im)
    else:
        box = pad_bbox(nonwhite_bbox(im), im, 0.08)
    return im.crop(box)


def main() -> None:
    canvas = Image.new("RGB", (W, H), STUDIO)
    cell_w = W // 3
    for i, (path, kind) in enumerate(FILES):
        im = subject_crop(open_rgb(path), kind)
        inner_w = max(1, cell_w - PAD * 2)
        inner_h = max(1, H - PAD - FLOOR)
        scale = min(inner_w / im.width, inner_h / im.height)
        nw = max(1, int(round(im.width * scale)))
        nh = max(1, int(round(im.height * scale)))
        fitted = im.resize((nw, nh), Image.Resampling.LANCZOS)
        px = i * cell_w + (cell_w - nw) // 2
        py = H - FLOOR - nh
        canvas.paste(fitted, (px, py), vignette_mask(fitted.size))
    canvas.save(OUT, "PNG")
    print("wrote", OUT, canvas.size)


if __name__ == "__main__":
    main()
