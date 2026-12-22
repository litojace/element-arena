"""Lay out the rig pictures (pictures.spec.ts) for review, with zoom crops.

python3 scripts/story/fawnfare-rig/boards.py [shots folder] [out folder]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

SHOTS = Path(sys.argv[1] if len(sys.argv) > 1 else "fawnfare-rig-shots")
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "docs/story/fawnfare-rig")
(OUT / "zoom").mkdir(parents=True, exist_ok=True)
INK, PAPER = (27, 22, 54), (240, 242, 236)
MOVES = ["stand", "walk (a)", "walk (b)", "hum", "headbutt: crouch",
         "headbutt: lunge", "sit"]


def labelled(rows, title):
    """Stack (label, image) rows under a title strip."""
    w = max(im.width for _, im in rows)
    h = 34 + sum(im.height + 24 for _, im in rows)
    board = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(board)
    d.rectangle([0, 0, w, 30], fill=INK)
    d.text((10, 9), title, fill=(255, 255, 255))
    y = 34
    for label, im in rows:
        d.text((8, y + 5), label, fill=INK)
        board.paste(im, (0, y + 22))
        y += im.height + 24
    return board


def save(im, name):
    im.save(OUT / f"{name}.webp", quality=92)


def strip(paths):
    ims = [Image.open(p).convert("RGB") for p in paths]
    out = Image.new("RGB", (sum(i.width for i in ims), max(i.height for i in ims)))
    x = 0
    for i in ims:
        out.paste(i, (x, 0))
        x += i.width
    return out


for stage in ["newborn", "tuned"]:
    views = ["down", "left", "up"]
    save(labelled([
        ("approved drawing (the design code at 92fa758, byte-identical): front, side, back",
         strip([SHOTS / f"approved-{stage}-{v}.png" for v in views])),
        ("the rig at rest: pieces from the painted atlas, placed by Phaser",
         strip([SHOTS / f"rest-{stage}-{v}.png" for v in views])),
    ], f"Fawnfare rig, {stage}: approved vs rig at rest (3 px per art unit)"), f"rest-{stage}")
    rows = [(f"{f}:  " + "  |  ".join(MOVES), Image.open(SHOTS / f"poses-{stage}-{f}.png").convert("RGB"))
            for f in ["down", "left", "right", "up"]]
    save(labelled(rows, f"Fawnfare rig, {stage}: every pose in every view (2 px per art unit)"), f"poses-{stage}")

save(labelled([
    ("front: Pangrove | stand | walk | hum | headbutt | sit | tuned walk | Mossloth",
     Image.open(SHOTS / "fight-down.png").convert("RGB")),
    ("side", Image.open(SHOTS / "fight-left.png").convert("RGB")),
], "Fight size (an art unit is half a rig pixel), beside champions drawn by their own rig"), "fight-size")

# Zoom crops: art boxes (x0, y0, x1, y1) in a cell of a poses picture
# (2 px a unit, the ground at y 380, the cell 400 px wide), scaled 4x.
CROPS = [
    ("fork-front", "down", 0, (80, 12, 120, 60)),
    ("eyes-front", "down", 0, (66, 66, 134, 102)),
    ("ears-front", "down", 0, (14, 34, 186, 96)),
    ("ruff-front", "down", 0, (66, 98, 134, 128)),
    ("hooves-front", "down", 0, (70, 150, 130, 176)),
    ("hum-hooves-front", "down", 3, (66, 84, 134, 150)),
    ("hum-side", "left", 3, (0, 16, 150, 178)),
    ("headbutt-face-side", "left", 5, (-10, 16, 130, 140)),
    ("sit-legs-side", "left", 6, (60, 120, 170, 178)),
    ("tail-side", "left", 0, (126, 106, 162, 146)),
    ("walk-legs-side", "left", 1, (80, 130, 160, 178)),
    ("back-ruff-tail", "up", 0, (70, 96, 130, 150)),
    ("back-sit-legs", "up", 6, (66, 130, 134, 178)),
    ("back-hum-legs", "up", 3, (60, 120, 140, 178)),
    ("side-hum-hind-hoof", "left", 3, (70, 120, 170, 178)),
    ("side-sit-hind-hoof", "left", 6, (70, 120, 170, 178)),
]
for stage in ["newborn", "tuned"]:
    for name, facing, cell, (x0, y0, x1, y1) in CROPS:
        im = Image.open(SHOTS / f"poses-{stage}-{facing}.png").convert("RGB")
        px = lambda x: cell * 400 + x * 2
        py = lambda y: 380 + (y - 169) * 2
        c = im.crop((px(x0), py(y0), px(x1), py(y1)))
        c = c.resize((c.width * 4, c.height * 4), Image.NEAREST)
        c.save(OUT / "zoom" / f"{stage}-{name}.webp", quality=95)
print("boards in", OUT)
