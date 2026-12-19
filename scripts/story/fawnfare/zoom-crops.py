"""The rule-11 close-ups (CLAUDE.md, "Zoom in on every small mark before a
picture goes out"): for each option, its small marks cut from the pictures
that go to the owner and enlarged with nearest-neighbour, nothing redrawn.

- The art, from zoom.ts's renders at 4 px a unit: the antlers' roots and
  tips, the ears' tips, the eyes, the hooves and the tail, from the front,
  the side and behind, newborn and after "DO!"; the grown stage's crown.
- The comic page (Vietnamese, the harder case for marks): the title's
  marks, the startled rings, "hm?!", the hum's notes and "mmm…", the bubble
  tails and name tags, DO!, the headbutt, the "you" tag.
- The court and the Plaza: their close-ups at 3x.

    npx tsx scripts/story/fawnfare/zoom.ts <artDir> "" newborn,tuned,grown
    python3 scripts/story/fawnfare/zoom-crops.py <pngDir> <artDir>

Writes <pngDir>/zoom/marks-<option>.png.
"""

import sys
from pathlib import Path

from PIL import Image

SHOTS = Path(sys.argv[1])
ART = Path(sys.argv[2])
OUT = SHOTS / "zoom"
OUT.mkdir(parents=True, exist_ok=True)
K = 4  # zoom.ts's pixels per art unit
NEWBORN_BOX = (0, -12)  # FAWN_VIEWBOX's corner
GROWN_BOX = (-20, -80)  # GROWN_VIEWBOX's corner


def art(name: str, box, corner=NEWBORN_BOX):
    x0, y0, x1, y1 = box
    im = Image.open(ART / name)
    return im.crop(
        ((x0 - corner[0]) * K, (y0 - corner[1]) * K, (x1 - corner[0]) * K, (y1 - corner[1]) * K)
    )


def shot(name: str, box, k: int):
    im = Image.open(SHOTS / name).crop(box)
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def whole(name: str, k: int):
    im = Image.open(SHOTS / name)
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def sheet(tiles, out: Path, width=1700):
    rows, row, w = [], [], 0
    for t in tiles:
        if w + t.width > width and row:
            rows.append(row)
            row, w = [], 0
        row.append(t)
        w += t.width + 8
    if row:
        rows.append(row)
    height = sum(max(t.height for t in r) + 8 for r in rows)
    o = Image.new("RGB", (width, height), "#556677")
    y = 0
    for r in rows:
        x = 0
        for t in r:
            o.paste(t, (x, y))
            x += t.width + 8
        y += max(t.height for t in r) + 8
    o.save(out)
    print(out, o.size)


for opt in ["birchling", "fernfawn", "chime"]:
    tiles = []
    for stage in ["newborn", "tuned"]:
        p = f"{opt}-{stage}-"
        tiles += [
            art(p + "down.png", (30, 18, 170, 110)),  # antlers, ears, eyes
            art(p + "left.png", (14, 18, 150, 110)),
            art(p + "up.png", (30, 18, 170, 80)),
            art(p + "down.png", (68, 150, 132, 176)),  # hooves
            art(p + "left.png", (80, 150, 166, 176)),
            art(p + "left.png", (128, 96, 176, 142)),  # tail
            art(p + "up.png", (66, 92, 134, 176)),  # rump, tail, hooves
        ]
    p = f"{opt}-grown-"
    tiles += [
        art(p + "down.png", (30, -62, 170, 50), GROWN_BOX),
        art(p + "left.png", (10, -62, 150, 50), GROWN_BOX),
        art(p + "up.png", (30, -62, 170, 50), GROWN_BOX),
    ]
    c = f"comic-{opt}-vi.png"
    tiles += [
        shot(c, (20, 20, 440, 90), 2),  # the title's marks
        shot(c, (60, 130, 450, 300), 2),  # Pangrove's tag, bubble, tail
        shot(c, (180, 400, 420, 560), 3),  # startled rings, buds
        shot(c, (310, 290, 460, 370), 3),  # hm?!
        shot(c, (520, 120, 1140, 420), 2),  # tags, bubbles, notes, mmm…
        shot(c, (1240, 150, 1500, 340), 2),  # DO!
        shot(c, (1240, 460, 1500, 720), 2),  # the headbutt
        shot(c, (1540, 680, 1640, 740), 4),  # the "you" tag
        whole(f"{dict(birchling='A', fernfawn='B', chime='C')[opt]}-{opt}-faces.png", 2),  # every expression
        whole(f"comic-{opt}-frame2.png", 2),  # the curious frame
        whole(f"court-{opt}-zoom.png", 3),  # Fawnfare and you on the court
        whole(f"plaza-{opt}-zoom.png", 3),  # and in the Plaza
    ]
    sheet(tiles, OUT / f"marks-{opt}.png")


# The legs (owner, 18 Dec: C's front legs "looked broken"): each foreleg on
# its own from the front, then the legs from the side and behind, every
# stage, at 4 px a unit.
for opt in ["birchling", "fernfawn", "chime"]:
    tiles = []
    for stage, corner, front, side, back in [
        ("newborn", NEWBORN_BOX, (62, 108, 138, 176), (70, 108, 168, 176), (62, 108, 138, 176)),
        ("tuned", NEWBORN_BOX, (62, 108, 138, 176), (70, 108, 168, 176), (62, 108, 138, 176)),
        ("grown", GROWN_BOX, (58, 86, 142, 176), (50, 86, 178, 176), (58, 86, 142, 176)),
    ]:
        p = f"{opt}-{stage}-"
        x0, y0, x1, y1 = front
        tiles += [
            art(p + "down.png", (x0, y0, 100, y1), corner),  # the left foreleg and hind leg
            art(p + "down.png", (100, y0, x1, y1), corner),  # the right ones
            art(p + "left.png", side, corner),
            art(p + "up.png", back, corner),
        ]
    sheet(tiles, OUT / f"legs-{opt}.png")
