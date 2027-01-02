"""Lays drawn faces beside Blender's measure, on the same bare head.

    python3 compare.py <out.png> <models folder> <name> <heads folder>[=caption] …

A row for each turned view: Blender's, then each folder's drawing (export.ts),
with the measure's features outlined in cyan over it.
"""

import base64
import io
import json
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

out, models, name = sys.argv[1:4]
drawings = [(a.split("=") + [a])[:2] for a in sys.argv[4:]]
K = 4
BACK = "#a9bacb"
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
heads = [(json.load(open(f"{folder}/{name}.json")), cap) for folder, cap in drawings]
left, top, right, bottom = heads[0][0]["box"]
size = ((right - left) * K, (bottom - top) * K)
TITLE = 34


def shown(path):
    return Image.open(path).convert("RGBA").resize(size, Image.LANCZOS)


def drawn(address):
    return (
        Image.open(io.BytesIO(base64.b64decode(address.split(",")[1])))
        .convert("RGBA")
        .resize(size, Image.LANCZOS)
    )


def edges(v):
    marks = shown(f"{models}/{name}-{v}-marks.png")
    lines = Image.new("L", size, 0)
    for channel in marks.split()[:3]:
        flat = channel.point(lambda p: 255 if p > 127 else 0)
        rim = ImageChops.subtract(
            flat.filter(ImageFilter.MaxFilter(5)), flat.filter(ImageFilter.MinFilter(3))
        )
        lines = ImageChops.lighter(lines, rim)
    return lines


views = range(1, len(heads[0][0]["views"]))
sheet = Image.new(
    "RGB", (size[0] * (1 + len(heads)), (size[1] + TITLE) * len(views)), "white"
)
pen = ImageDraw.Draw(sheet)
for row, v in enumerate(views):
    form, model = (shown(f"{models}/{name}-{v}-{what}.png") for what in ("form", "model"))
    yaw = heads[0][0]["views"][v]["yaw"]
    cells = [(f"Blender, {yaw}°", model)]
    for head, caption in heads:
        cell = form.copy()
        for part in ("eyes", "mouth", "worn"):
            if head["drawn"][v].get(part):
                cell = Image.alpha_composite(cell, drawn(head["drawn"][v][part]))
        line = Image.new("RGBA", size, "#00e5ff")
        line.putalpha(edges(v).point(lambda p: p * 3 // 4))
        cells.append((f"{caption}, {yaw}°", Image.alpha_composite(cell, line)))
    for column, (caption, cell) in enumerate(cells):
        x, y = column * size[0], row * (size[1] + TITLE)
        pen.text((x + 10, y + 4), caption, "black", FONT)
        ground = Image.new("RGBA", size, BACK)
        sheet.paste(Image.alpha_composite(ground, cell), (x, y + TITLE))
sheet.save(out)
