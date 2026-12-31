"""生成题材图标检查用的拼图（开发辅助）。"""
import sys
from pathlib import Path

from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
for kind, cols, size, name in [
    ("traits", 10, 72, "traits_sheet.png"),
    ("items", 12, 64, "items_sheet.png"),
    ("champions", 14, 64, "champions_sheet.png"),
]:
    files = sorted((ROOT / "public" / "assets" / kind).glob("*.webp"))
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * size, rows * size), (14, 19, 30))
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGBA").resize((size - 8, size - 8), Image.Resampling.LANCZOS)
        sheet.paste(im, ((i % cols) * size + 4, (i // cols) * size + 4), im)
    out = ROOT / "research" / name
    sheet.save(out)
    print(out, len(files))
