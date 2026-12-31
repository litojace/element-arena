"""Today beside each new design, a row for each briefing and size.

python3 scripts/briefing-2-0/compare.py <folder of shots> <out.webp>
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "results-2-0"))
sys.dont_write_bytecode = True
from sheet import INK, grid, labelled  # noqa: E402

DESIGNS = [("Hiện tại", ""), ("A", "-a"), ("B", "-b")]
ROWS = [
    ("wave", "844x390", "Cốt truyện, chương 1 màn 3"),
    ("keeper", "844x390", "Người Giữ, chương 1"),
    ("spire", "844x390", "Tháp, tầng 3"),
    ("wave", "667x375", "Điện thoại nhỏ"),
    ("wave", "1440x900", "Máy tính"),
]
folder, out = sys.argv[1:]
rows = [
    grid(
        [
            labelled(f"{folder}/{name}-{size}-vi{end}.png", f"{design} · {what}", 1000)
            for design, end in DESIGNS
        ],
        3,
    )
    for name, size, what in ROWS
]
sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)), INK)
top = 0
for row in rows:
    sheet.paste(row, (0, top))
    top += row.height
sheet.save(out, quality=88)
