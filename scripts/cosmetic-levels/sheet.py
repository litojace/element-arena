"""Lay pictures out as a labelled sheet (README.md).

sheet.py OUT.png --col "main · High=dir/lobby__high__844.png" --col ... [--row ...]
Each --row starts a new row; --crop x,y,w,h (CSS px at 2x) and --zoom N (nearest
neighbour) apply to every picture.
"""
import argparse
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BAR = 34


def cell(spec, crop, zoom, width):
    label, path = spec.split("=", 1)
    im = Image.open(path).convert("RGB")
    if crop:
        x, y, w, h = (int(v) * 2 for v in crop.split(","))
        im = im.crop((x, y, x + w, y + h))
    if zoom != 1:
        im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST)
    if width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    out = Image.new("RGB", (im.width, im.height + BAR), "#0d0d0f")
    out.paste(im, (0, BAR))
    ImageDraw.Draw(out).text((10, 6), label, "#fff3d6", ImageFont.truetype(FONT, 18))
    return out


p = argparse.ArgumentParser()
p.add_argument("out")
p.add_argument("--row", action="append", nargs="+", required=True)
p.add_argument("--crop")
p.add_argument("--zoom", type=float, default=1)
p.add_argument("--width", type=int, default=0)
a = p.parse_args()
rows = [[cell(c, a.crop, a.zoom, a.width) for c in row] for row in a.row]
gap = 8
w = max(sum(c.width + gap for c in r) for r in rows)
h = sum(max(c.height for c in r) + gap for r in rows)
sheet = Image.new("RGB", (w, h), "#ffffff")
y = 0
for r in rows:
    x = 0
    for c in r:
        sheet.paste(c, (x, y))
        x += c.width + gap
    y += max(c.height for c in r) + gap
sheet.save(a.out)
