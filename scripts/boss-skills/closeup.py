"""The same cut of one frame in several looks, at the density it was taken.

python3 scripts/boss-skills/closeup.py <out>.webp --crop 330,30,660,330
    "A · Broken Court=<frame>.png" "B · Stone Crown=<frame>.png" ... [--gray]

--gray adds each cut without its colors underneath: a warning must still read.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw

from compare import GAP, GOLD, INK, LABEL, picture, write


def main():
    args = argparse.ArgumentParser()
    args.add_argument("out", type=Path)
    args.add_argument("looks", nargs="+")
    args.add_argument("--crop", required=True)
    args.add_argument("--gray", action="store_true")
    a = args.parse_args()
    crop = tuple(int(v) for v in a.crop.split(","))
    looks = [
        (label, picture(Path(path), crop))
        for label, path in (look.split("=", 1) for look in a.looks)
    ]
    w, h = looks[0][1].size
    rows = 2 if a.gray else 1
    sheet = Image.new(
        "RGB", (len(looks) * (w + GAP), LABEL + rows * (h + GAP)), INK
    )
    draw = ImageDraw.Draw(sheet)
    for i, (label, cut) in enumerate(looks):
        write(draw, i * (w + GAP) + 8, 5, label, 17, GOLD)
        sheet.paste(cut, (i * (w + GAP), LABEL))
        if a.gray:
            sheet.paste(cut.convert("L"), (i * (w + GAP), LABEL + h + GAP))
    a.out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(a.out, quality=90, method=5)


if __name__ == "__main__":
    main()
