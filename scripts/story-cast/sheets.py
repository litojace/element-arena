"""Lay pages.spec.ts's pictures out for a look, page by page.

  python3 -I scripts/story-cast/sheets.py <pages folder> <out folder> <chapter> [size-lang]

- sheet-<n>.jpg: each page on today's cast | the 2.0 cast;
- feet-<n>.jpg: each 2.0 figure's feet at 3x a phone's pixels, a red line at
  its lowest solid pixel and a cyan box round its shadow;
- problems.txt: what the comics' own checks say of the 2.0 page, and which of
  it today's page says too.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

PAGES_A_SHEET = 4
PAGE_WIDTH = 960
CROP = (300, 150)  # a feet crop, CSS pixels ÷ ZOOM
ZOOM = 3
CROPS_A_ROW, CROPS_A_SHEET = 5, 30
FONT = ImageFont.truetype(
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18
)


def titled(picture, words):
    out = Image.new("RGB", (picture.width, picture.height + 26), "white")
    ImageDraw.Draw(out).text((6, 2), words, fill="black", font=FONT)
    out.paste(picture, (0, 26))
    return out


def grid(pictures, across, gap=6):
    wide, high = pictures[0].size
    down = -(-len(pictures) // across)
    out = Image.new("RGB", (across * (wide + gap), down * (high + gap)), "magenta")
    for i, picture in enumerate(pictures):
        out.paste(picture, (i % across * (wide + gap), i // across * (high + gap)))
    return out


def page_picture(file, words):
    picture = Image.open(file).convert("RGB")
    size = (PAGE_WIDTH, round(picture.height * PAGE_WIDTH / picture.width))
    return titled(picture.resize(size, Image.LANCZOS), words)


def feet_crops(file, note, name):
    """Each figure's feet, cut from the page's picture and enlarged."""
    picture = Image.open(file).convert("RGB")
    wide, high = CROP[0] / ZOOM * 1.6, CROP[1] / ZOOM * 1.6
    for panel in note["panels"]:
        foot_edge = panel["box"]["y"] + panel["box"]["height"]
        # The page is as wide as the screen the spec asked for.
        scale = picture.width / note["width"]
        for figure in panel["figures"]:
            body = figure["body"]
            foot = body["y"] + body["height"]
            if foot > foot_edge:
                continue
            left = body["x"] + body["width"] / 2 - wide / 2
            top = foot - high * 0.72
            box = [round(v * scale) for v in (left, top, left + wide, top + high)]
            crop = picture.crop(box).resize((480, 240), Image.NEAREST)
            grow = 480 / wide
            pen = ImageDraw.Draw(crop)
            pen.line([(0, 0.72 * 240), (90, 0.72 * 240)], fill="red")
            pen.line([(390, 0.72 * 240), (480, 0.72 * 240)], fill="red")
            shade = figure.get("shade")
            if shade:
                x, y = (shade["x"] - left) * grow, (shade["y"] - top) * grow
                pen.rectangle(
                    [x, y, x + shade["width"] * grow, y + shade["height"] * grow],
                    outline="cyan",
                )
            on = f" on {figure['on']}" if figure.get("on") else ""
            yield titled(crop, f"{name} {figure['who']}{on}"[:44])


def main(pages, out, chapter, size="667x375-en"):
    pages, out = Path(pages), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    order = (pages / f"order-{chapter}.txt").read_text().split()
    pairs, crops, said = [], [], []
    for comic in order:
        for new in sorted((pages / "polished" / size).glob(f"{comic}-[0-9]*.png")):
            old = pages / "today" / size / new.name
            name = new.stem
            note = json.loads(new.with_suffix(".json").read_text())
            note["width"] = int(size.split("x")[0])
            was = json.loads(old.with_suffix(".json").read_text())["problems"]
            pairs += [
                page_picture(old, f"{name} · today"),
                page_picture(new, f"{name} · 2.0"),
            ]
            crops += feet_crops(new, note, name)
            said += [
                f"{name}: {'(today too) ' if p in was else ''}{p}"
                for p in note["problems"]
            ]
    step = PAGES_A_SHEET * 2
    for n, i in enumerate(range(0, len(pairs), step), 1):
        grid(pairs[i : i + step], 2).save(out / f"sheet-{n:02}.jpg", quality=88)
    for n, i in enumerate(range(0, len(crops), CROPS_A_SHEET), 1):
        grid(crops[i : i + CROPS_A_SHEET], CROPS_A_ROW).save(
            out / f"feet-{n:02}.jpg", quality=90
        )
    (out / "problems.txt").write_text("\n".join(said) + "\n")
    print(f"{len(pairs) // 2} pages, {len(crops)} pairs of feet, {len(said)} problems")


main(*sys.argv[1:])
