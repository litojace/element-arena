"""Lays two folders of look pictures side by side, labeled.

  python side_by_side.py <today folder> <new folder> <out.jpg> <file> [<file> ...]
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
LABELS = "Hiện tại", "Bản mới"
GAP, BAR, WIDE = 12, 56, 1200


def main(today, new, out, *files):
    rows = []
    for name in files:
        pair = [Image.open(os.path.join(folder, name)).convert("RGB") for folder in (today, new)]
        rows.append([p.resize((WIDE, round(p.height * WIDE / p.width)), Image.LANCZOS) for p in pair])
    sheet = Image.new("RGB", (WIDE * 2 + GAP, sum(a.height + GAP for a, _ in rows) + BAR), "#17130f")
    draw, font = ImageDraw.Draw(sheet), ImageFont.truetype(FONT, 36)
    y = BAR
    for k, label in enumerate(LABELS):
        draw.text((k * (WIDE + GAP) + 16, 8), label, "#f6ead2", font)
    for pair in rows:
        for k, picture in enumerate(pair):
            sheet.paste(picture, (k * (WIDE + GAP), y))
        y += pair[0].height + GAP
    sheet.save(out, quality=88)


if __name__ == "__main__":
    main(*sys.argv[1:])
