"""生成交付截图拼图，便于逐张 QA 检查（非产品运行依赖）。"""
import sys
from pathlib import Path

from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
files = sorted((ROOT / "docs" / "screenshots").glob("*.png"))
cols, tw, th = 5, 216, 480
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), (7, 11, 18))
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB")
    im.thumbnail((tw - 4, th - 4), Image.Resampling.LANCZOS)
    x = (i % cols) * tw + (tw - im.width) // 2
    y = (i // cols) * th + (th - im.height) // 2
    sheet.paste(im, (x, y))
out = ROOT / "docs" / "screenshots-overview.jpg"
sheet.save(out, quality=86)
print(out, len(files))
