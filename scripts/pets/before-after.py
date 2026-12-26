"""Before and after, one skin a band: today's row over the draft's.

    python3 scripts/pets/before-after.py <before.png> <after.png> <out.webp> "Name 1,Name 2,..."

Each input is scripts/pets/views-sheet.ts's picture of the same skins in
the same order (one row a skin, five views).
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

before, after, out, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(",")
AFTER = os.environ.get("AFTER_TAG", "draft")
a, b = Image.open(before).convert("RGB"), Image.open(after).convert("RGB")
rows = len(names)
h = a.height // rows
label = 270
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
sheet = Image.new("RGB", (a.width + label, h * rows * 2 + 8 * rows), "#11142a")
d = ImageDraw.Draw(sheet)
y = 0
for i, name in enumerate(names):
    for tag, src, colour in (("today", a, "#9aa3c7"), (AFTER, b, "#ff6bd6")):
        sheet.paste(src.crop((0, i * h, src.width, (i + 1) * h)), (label, y))
        d.text((14, y + h // 2 - 26), name, fill="#ffffff", font=font)
        d.text((14, y + h // 2 + 6), tag, fill=colour, font=small)
        y += h
    y += 8
sheet.save(out, "WEBP", quality=84, method=6)
print(out, sheet.size)
