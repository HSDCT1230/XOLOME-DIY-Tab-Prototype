"""Prepare 潮玩 entry + shooting guide assets to match existing DIY cover styles."""
from __future__ import annotations

import importlib.util
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(r"d:\cursoe_code\XOLOME DIY Tab Prototype")
OUT = ROOT / "covers-v2"
SRC = OUT / "_src"
ASSETS = Path(
    r"C:\Users\Administrator\.cursor\projects\d-cursoe-code-XOLOME-DIY-Tab-Prototype\assets"
)
WHITE = (252, 252, 252)
RW, RH = 768, 1152


def load_guide_mod():
    path = ROOT / "scripts" / "fix-guide-frames.py"
    spec = importlib.util.spec_from_file_location("fix_guide_frames", path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader
    spec.loader.exec_module(mod)
    return mod


G = load_guide_mod()


def find_asset(substr: str) -> Path:
    hits = sorted(ASSETS.glob(f"*{substr}*"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not hits:
        raise FileNotFoundError(substr)
    return hits[0]


def contain_on_canvas(im: Image.Image, tw: int, th: int, pad: float = 0.08) -> Image.Image:
    arr = im.convert("RGB")
    w, h = arr.size
    px = arr.load()
    minx, miny, maxx, maxy = w, h, -1, -1
    step = max(1, min(w, h) // 400)
    for y in range(0, h, step):
        for x in range(0, w, step):
            r, g, b = px[x, y]
            if min(r, g, b) < 228 or (r + g + b) / 3 < 235:
                minx, miny = min(minx, x), min(miny, y)
                maxx, maxy = max(maxx, x), max(maxy, y)
    if maxx < 0:
        sub = arr
    else:
        pad_px = max(8, min(w, h) // 40)
        sub = arr.crop(
            (
                max(0, minx - pad_px),
                max(0, miny - pad_px),
                min(w, maxx + pad_px + 1),
                min(h, maxy + pad_px + 1),
            )
        )
    iw, ih = sub.size
    max_w, max_h = tw * (1 - pad * 2), th * (1 - pad * 2)
    scale = min(max_w / iw, max_h / ih)
    nw, nh = max(1, int(round(iw * scale))), max(1, int(round(ih * scale)))
    resized = sub.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (tw, th), WHITE)
    canvas.paste(resized, ((tw - nw) // 2, (th - nh) // 2))
    return canvas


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


def save(im: Image.Image, name: str) -> None:
    path = OUT / name
    tmp = OUT / f".tmp_{name}"
    im.save(tmp, "PNG")
    try:
        tmp.replace(path)
    except OSError:
        alt = OUT / f"_new_{name}"
        im.save(alt, "PNG")
        path.write_bytes(alt.read_bytes())
        alt.unlink(missing_ok=True)
        tmp.unlink(missing_ok=True)
    print(f"OK {name} {im.size[0]}x{im.size[1]}")


def main() -> None:
    SRC.mkdir(parents=True, exist_ok=True)
    entry_src = find_asset("___1-d7abecc6")
    # Prefer latest user-supplied full-body studio frame for 拍摄示意图
    user_guide = SRC / "guide_chaowan_user_src.png"
    guide_src = user_guide
    for key in ("5aefa245", "549b0f28", "___3-139322dd", "___2-d9917b88"):
        try:
            guide_src = find_asset(key)
            shutil.copy2(guide_src, user_guide)
            break
        except FileNotFoundError:
            continue
    if not user_guide.exists():
        raise FileNotFoundError("guide_chaowan_user_src.png")
    print("entry", entry_src.name)
    print("guide", guide_src.name if hasattr(guide_src, "name") else user_guide.name)

    # Entry cover: leave to tighten-replica-covers.py (slot fill). Only refresh src copy.
    shutil.copy2(entry_src, SRC / "chaowan_entry_src.png")
    print("entry src refreshed (cover via tighten-replica-covers)")

    # 拍摄示意图：优先干净棚拍源（勿用已带黑框取景图，否则会残留黑边）
    studio_candidates = [
        SRC / "chaowan_entry_src.png",
        SRC / "guide_chaowan_user_src.png",
    ]
    # If user_guide is already a black viewfinder, prefer entry studio plate
    guide_raw = G.open_rgb(user_guide)
    guide_raw = G.strip_green_crosshair(guide_raw)
    if G.is_viewfinder_framed(guide_raw) and (SRC / "chaowan_entry_src.png").exists():
        print("skip framed guide src → use chaowan_entry_src studio plate")
        photo = G.open_rgb(SRC / "chaowan_entry_src.png")
    elif G.is_viewfinder_framed(guide_raw):
        photo = G.extract_photo(guide_raw, thr=40)
        print(f"extracted from bezel {photo.size[0]}x{photo.size[1]}")
    else:
        photo = guide_raw

    photo = G.strip_dark_vignette_border(photo, thr=190)
    photo = G.trim_polaroid_margin(photo)
    # Avoid heavy floor inpaint that smears sneakers — only light BR wipe
    photo = G.strip_green_crosshair(photo)
    photo = G.subject_portrait_crop(photo)
    photo = G.strip_dark_vignette_border(photo, thr=200)
    import numpy as np

    arr = np.asarray(photo.convert("RGB")).copy()
    dark = arr.min(axis=2) < 40
    h, w = arr.shape[:2]
    edge = np.zeros((h, w), dtype=bool)
    edge[: max(6, h // 30), :] = True
    edge[-max(6, h // 30) :, :] = True
    edge[:, : max(6, w // 30)] = True
    edge[:, -max(6, w // 30) :] = True
    arr[dark & edge] = WHITE
    photo = Image.fromarray(arr, "RGB")
    pw, ph = photo.size
    # Thin BR watermark only
    photo = photo.crop((0, 0, pw - max(4, int(pw * 0.008)), ph - max(6, int(ph * 0.01))))
    print(f"guide photo {photo.size[0]}x{photo.size[1]}")
    guide = G.rebuild_guide(
        photo,
        feet_room=False,
        fit_pad=0.0,
        focus_y=None,
        lens_look=False,
        # 略收黑边，取景窗更大；仍留边距保证主体不顶出圆角
        margin_x=28,
        margin_top=28,
        margin_bot=36,
        window_fit="cover",
    )
    save(guide, "guide-chaowan.png")
    print("done")


if __name__ == "__main__":
    main()
