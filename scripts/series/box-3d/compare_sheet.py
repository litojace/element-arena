"""One sheet: Blender's view of the box beside our drawing for every view, and
real shots before and after.

    python compare_sheet.py <views folder> <before folder> <after folder> <out.jpg>
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

INK, PAPER, SOFT = "#1f1a17", "#f3efe6", "#6b625a"
EDGE, GAP = 40, 24
#: A view's own picture, cropped to the box.
CROP, CELL = (40, 60, 700, 640), (520, 457)
#: Each shot: the still's file, what it shows, the piece of it looked at closer.
SHOTS = [
    ("131.20-131.2", "2:11.2, the box on Voltkit's head, on the bridge", (330, 740, 760, 1160)),
    ("049.80-49.8", "0:49.8, one side of it in Voltkit's arms", (300, 860, 760, 1300)),
    ("030.60-30.6", "0:30.6, down to the box on the floor", (130, 500, 1060, 1380)),
]
FRAME = (360, 640)


def font(size: int):
    return ImageFont.load_default(size)


def fit(picture: Image.Image, wide: int, high: int):
    share = min(wide / picture.width, high / picture.height)
    size = (round(picture.width * share), round(picture.height * share))
    return picture.resize(size, Image.Resampling.LANCZOS)


def views(sheet, pen, folder: Path, top: int) -> int:
    labels = json.loads((Path(__file__).parent / "views.json").read_text())
    for number, (name, view) in enumerate(labels.items()):
        x = EDGE + (number % 3) * (2 * CELL[0] + 4 + GAP)
        y = top + number // 3 * (CELL[1] + 74)
        pen.text((x, y), view["label"], INK, font(30))
        for side, (end, whose) in enumerate((("-3d", "Blender"), ("", "Our drawing"))):
            picture = Image.open(folder / f"{name}{end}.png").convert("RGB").crop(CROP)
            left = x + side * (CELL[0] + 4)
            sheet.paste(picture.resize(CELL, Image.Resampling.LANCZOS), (left, y + 42))
            pen.text((left + 12, y + 50), whose, SOFT, font(22))
    return top + 3 * (CELL[1] + 74)


def shots(sheet, pen, before: Path, after: Path, top: int) -> int:
    # What the close piece may be wide, beside the whole of it.
    wide = 2 * CELL[0] + 4 - FRAME[0] - 8
    for number, (name, label, piece) in enumerate(SHOTS):
        x = EDGE + number * (2 * CELL[0] + 4 + GAP)
        pen.text((x, top), label, INK, font(28))
        for row, (folder, when) in enumerate(((before, "Before"), (after, "After"))):
            y = top + 44 + row * (FRAME[1] + 12)
            still = Image.open(folder / f"{name}.png").convert("RGB")
            sheet.paste(fit(still, *FRAME), (x, y))
            close = fit(still.crop(piece), wide, FRAME[1])
            sheet.paste(close, (x + FRAME[0] + 8, y))
            pen.rectangle((x, y, x + 120, y + 38), INK)
            pen.text((x + 12, y + 4), when, PAPER, font(26))
    return top + 44 + 2 * (FRAME[1] + 12)


def main(folder: Path, before: Path, after: Path, out: Path):
    wide = 2 * EDGE + 3 * (2 * CELL[0] + 4) + 2 * GAP
    high = 110 + 3 * (CELL[1] + 74) + 70 + 44 + 2 * (FRAME[1] + 12) + EDGE
    sheet = Image.new("RGB", (wide, high), PAPER)
    pen = ImageDraw.Draw(sheet)
    title = (
        "The box of “Do Not Open” from every side: Blender is the measure, the film draws it in 2D"
    )
    pen.text((EDGE, 30), title, INK, font(42))
    under = views(sheet, pen, folder, 110)
    pen.text((EDGE, under + 8), "In three shots of episode 1", INK, font(36))
    shots(sheet, pen, before, after, under + 70)
    sheet.save(out, quality=90)


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit("Say the views' folder, the stills before and after, and the sheet's file")
    main(*map(Path, sys.argv[1:]))
