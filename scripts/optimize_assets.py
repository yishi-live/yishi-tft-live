#!/usr/bin/env python3
"""把下载的原始图片转换为体积更小、适合移动网络的 WebP。"""
import json
import os
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / ".cache" / "raw-assets"
OUT = ROOT / "public" / "assets"

SPECS = {
    "champions": (160, 160, 82),
    "splashes": (720, 405, 78),
    "traits": (96, 96, 86),
    "items": (96, 96, 86),
}


def fallback_image(path: Path, kind: str, ident: str):
    colors = {
        "champions": ((42, 57, 88), (15, 21, 35)),
        "splashes": ((26, 37, 60), (8, 11, 19)),
        "traits": ((36, 48, 68), (17, 23, 36)),
        "items": ((48, 42, 30), (18, 15, 12)),
    }
    w, h, _ = SPECS[kind]
    bg, fg = colors.get(kind, ((30, 36, 52), (12, 16, 26)))
    img = Image.new("RGB", (w, h), bg)
    draw = ImageDraw.Draw(img)
    # 斜向渐变底纹
    for y in range(h):
        for x in range(0, w, 2):
            t = (x / max(w - 1, 1) + y / max(h - 1, 1)) / 2
            px = tuple(int(bg[i] * (1 - t) + fg[i] * t) for i in range(3))
            draw.line([(x, y), (min(x + 1, w - 1), y)], fill=px)
    letter = (ident or "?").replace("DA_", "").replace("19", "")[:1].upper() or "?"
    font = None
    for candidate in [
        "C:/Windows/Fonts/bahnschrift.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
    ]:
        try:
            font = ImageFont.truetype(candidate, int(min(w, h) * 0.42))
            break
        except Exception:
            pass
    if font is None:
        font = ImageFont.load_default()
    box = draw.textbbox((0, 0), letter, font=font)
    draw.text(((w - (box[2] - box[0])) / 2 - box[0], (h - (box[3] - box[1])) / 2 - box[1]), letter, fill=(214, 255, 79), font=font)
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=80, method=5)


def main():
    missing = []
    total = 0
    for kind, (w, h, quality) in SPECS.items():
        src_dir = RAW / kind
        dst_dir = OUT / kind
        dst_dir.mkdir(parents=True, exist_ok=True)
        for src in sorted(src_dir.glob("*.png")):
            dst = dst_dir / (src.stem + ".webp")
            try:
                im = Image.open(src)
                im.load()
                is_rgba = im.mode in ("RGBA", "LA", "P") and kind in ("traits", "items", "champions")
                if is_rgba:
                    im = im.convert("RGBA")
                    fitted = ImageOps.fit(im, (w, h), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
                    fitted.save(dst, "WEBP", quality=quality, method=6, exact=False)
                else:
                    im = im.convert("RGB")
                    fitted = ImageOps.fit(im, (w, h), Image.Resampling.LANCZOS, centering=(0.5, 0.42 if kind == "splashes" else 0.5))
                    fitted.save(dst, "WEBP", quality=quality, method=6)
                total += 1
            except Exception as exc:  # noqa: BLE001
                missing.append((str(src), str(exc)))
    for kind in SPECS:
        dst_dir = OUT / kind
        dst_dir.mkdir(parents=True, exist_ok=True)
        for item in json.loads((RAW / "missing.json").read_text(encoding="utf-8")):
            if item.get("kind") == kind:
                target = dst_dir / (item["id"].lower() + ".webp")
                fallback_image(target, kind, item.get("label") or item["id"])
                missing.append((item["kind"] + "/" + item["id"], "placeholder"))

    font_src = RAW / "fonts"
    font_dst = OUT / "fonts"
    font_dst.mkdir(parents=True, exist_ok=True)
    for f in font_src.glob("*.woff2"):
        shutil.copy2(f, font_dst / f.name)

    print(f"✓ 优化 {total} 张图片；占位 {sum(1 for _, r in missing if r == 'placeholder')} 张")
    if missing:
        for p, reason in missing[:20]:
            print("  ", reason, p)


if __name__ == "__main__":
    sys.exit(main())
