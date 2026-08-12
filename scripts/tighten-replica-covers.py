"""
Rebuild L2 replica covers: large subject, slot-filling, no visible photo-edge rectangle.
- Normalize studio white → canvas white (kills visible frame)
- Tall/portrait subjects: mild COVER into 2:3 (fills slot; keep head/feet)
- Wide pet: CONTAIN into 2:3 (full body; seamless white letterbox)
Does NOT touch guide-*.png.
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "covers-v2"
SRC = OUT / "_src"
DESK = Path(r"C:\Users\Administrator\Desktop\小程序DIY图")
RW, RH = 768, 1152
WHITE = (252, 252, 252)

SOURCES = {
    "diy-realtime-person-clean.png": DESK / "生成纯白底小女孩打招呼图片.png",
    "diy-realtime-pet-clean.png": DESK / "狗.png",
    "diy-realtime-toy-clean.png": DESK / "机甲角色.png",
    "diy-realtime-chaowan-clean.png": SRC / "chaowan_entry_src.png",
}

def zoom_in(im: Image.Image, zoom: float = 1.06, fx: float = 0.5, fy: float = 0.45) -> Image.Image:
    w, h = im.size
    cw, ch = max(1, int(round(w / zoom))), max(1, int(round(h / zoom)))
    left = int(round((w - cw) * fx))
    top = int(round((h - ch) * fy))
    left = max(0, min(left, w - cw))
    top = max(0, min(top, h - ch))
    return im.crop((left, top, left + cw, top + ch)).resize((w, h), Image.Resampling.LANCZOS)


# mode, fx, fy, pad_or_zoom
PARAMS = {
    "diy-realtime-person-clean.png": ("cover", 0.48, 0.40, 1.06),
    "diy-realtime-pet-clean.png": ("contain", 0.50, 0.55, 0.02),
    "diy-realtime-toy-clean.png": ("cover", 0.48, 0.42, 1.10),
    "diy-realtime-chaowan-clean.png": ("cover", 0.50, 0.42, 1.08),
}


def open_rgb(path: Path) -> Image.Image:
    im = Image.open(path)
    if im.mode in ("RGBA", "LA"):
        bg = Image.new("RGB", im.size, WHITE)
        bg.paste(im, mask=im.split()[-1])
        return bg
    return im.convert("RGB")


def normalize_studio_white(im: Image.Image, thr: int = 232) -> Image.Image:
    """Force near-white studio / paper to exact canvas white — removes visible photo frame."""
    arr = np.asarray(im, dtype=np.uint8).copy()
    near = (arr.min(axis=2) >= thr) & ((arr.max(axis=2) - arr.min(axis=2)) <= 18)
    arr[near] = WHITE
    return Image.fromarray(arr, "RGB")


def ink_bbox(
    im: Image.Image,
    ink_t: int = 225,
    col_frac: float = 0.006,
    row_frac: float = 0.005,
):
    arr = np.asarray(im, dtype=np.uint8)
    h, w, _ = arr.shape
    ink = (arr.min(axis=2) < ink_t) & ((arr.astype(np.int16).sum(axis=2) / 3) < ink_t + 12)
    col = ink.mean(axis=0) >= col_frac
    row = ink.mean(axis=1) >= row_frac
    xs = np.where(col)[0]
    ys = np.where(row)[0]
    if len(xs) < 8 or len(ys) < 8:
        return 0, 0, w, h
    x0, x1 = int(xs[0]), int(xs[-1]) + 1
    y0, y1 = int(ys[0]), int(ys[-1]) + 1
    pad_x = max(14, int((x1 - x0) * 0.08))
    pad_y = max(18, int((y1 - y0) * 0.06))
    return (
        max(0, x0 - pad_x),
        max(0, y0 - pad_y),
        min(w, x1 + pad_x),
        min(h, y1 + pad_y),
    )


def cover_crop(im: Image.Image, tw: int, th: int, fx: float = 0.5, fy: float = 0.45) -> Image.Image:
    iw, ih = im.size
    scale = max(tw / iw, th / ih)
    nw, nh = max(tw, int(round(iw * scale))), max(th, int(round(ih * scale)))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = int(round((nw - tw) * fx))
    top = int(round((nh - th) * fy))
    left = max(0, min(left, nw - tw))
    top = max(0, min(top, nh - th))
    return resized.crop((left, top, left + tw, top + th))


def contain_on_canvas(im: Image.Image, tw: int, th: int, pad: float = 0.04) -> Image.Image:
    iw, ih = im.size
    max_w, max_h = tw * (1 - pad * 2), th * (1 - pad * 2)
    scale = min(max_w / iw, max_h / ih)
    nw, nh = max(1, int(round(iw * scale))), max(1, int(round(ih * scale)))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (tw, th), WHITE)
    canvas.paste(resized, ((tw - nw) // 2, (th - nh) // 2))
    return canvas


def save(im: Image.Image, name: str) -> None:
    path = OUT / name
    tmp = OUT / f".tmp_{name}"
    im.save(tmp, "PNG", optimize=False)
    try:
        tmp.replace(path)
    except OSError:
        alt = OUT / f"_new_{name}"
        im.save(alt, "PNG", optimize=False)
        path.write_bytes(alt.read_bytes())
        alt.unlink(missing_ok=True)
        tmp.unlink(missing_ok=True)
    print(f"  wrote {name} {im.size[0]}x{im.size[1]}")


def main() -> None:
    print("== Rebuild L2 replica covers (fill slot, no photo edge) ==")
    for name, src in SOURCES.items():
        if not src.exists():
            fb = OUT / name
            if not fb.exists():
                print("MISS", name, src)
                continue
            print(f"MISS src {src.name}; use existing {name}")
            src = fb
        im = normalize_studio_white(open_rgb(src))
        x0, y0, x1, y1 = ink_bbox(im)
        sub = normalize_studio_white(im.crop((x0, y0, x1, y1)))
        mode, fx, fy, pad = PARAMS[name]
        if mode == "contain":
            out = contain_on_canvas(sub, RW, RH, pad=pad)
        else:
            sw, sh = sub.size
            m = max(8, int(min(sw, sh) * 0.02))
            padded = Image.new("RGB", (sw + m * 2, sh + m * 2), WHITE)
            padded.paste(sub, (m, m))
            out = cover_crop(padded, RW, RH, fx=fx, fy=fy)
            if pad and pad > 1.0:
                out = zoom_in(out, zoom=pad, fx=fx, fy=fy)
        out = normalize_studio_white(out, thr=238)
        print(
            f"  {name}: mode={mode} bbox={x0},{y0}-{x1},{y1} "
            f"sub={sub.size[0]}x{sub.size[1]}"
        )
        save(out, name)


if __name__ == "__main__":
    main()
