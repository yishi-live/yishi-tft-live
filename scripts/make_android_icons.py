"""从品牌 512 图标生成 Android 传统启动图标（圆角方形 + 圆形）。"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "icons" / "icon-512.png"
RES = ROOT / "android" / "res"
SIZES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}


def rounded_mask(size, radius, circle=False):
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    if circle:
        d.ellipse((0, 0, size - 1, size - 1), fill=255)
    else:
        d.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


base = Image.open(SRC).convert("RGBA")
for density, px in SIZES.items():
    out = RES / f"mipmap-{density}"
    out.mkdir(parents=True, exist_ok=True)
    icon = base.resize((px, px), Image.Resampling.LANCZOS)
    square = icon.copy()
    square.putalpha(rounded_mask(px, int(px * 0.225)))
    square.save(out / "ic_launcher.png", "PNG")
    circle = icon.copy()
    circle.putalpha(rounded_mask(px, 0, circle=True))
    circle.save(out / "ic_launcher_round.png", "PNG")
print("✓ Android 图标已生成：", ", ".join(f"{k}={v}px" for k, v in SIZES.items()))
