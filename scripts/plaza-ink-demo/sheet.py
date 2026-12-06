"""DEMO (not for merge): lay the Plaza pen pictures out as comparison sheets.

python3 scripts/plaza-ink-demo/sheet.py <shots folder> <out folder>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
big, small = ImageFont.truetype(FONT, 30), ImageFont.truetype(FONT, 22)
LEVELS = [("1", "1.0 (today)"), ("0.8", "0.8 (champions' weight)"), ("0.6", "0.6 (dens' pen)")]
GAP, HEAD, LABEL = 16, 64, 36


def sheet(title, rows, name):
    """rows: [(row label, [(column label, image path)])]"""
    ims = [[(lab, Image.open(p).convert("RGB")) for lab, p in r] for _, r in rows]
    width = max(sum(im.width for _, im in r) + GAP * (len(r) + 1) for r in ims)
    height = HEAD + sum(max(im.height for _, im in r) + LABEL * 2 + GAP for r in ims)
    s = Image.new("RGB", (width, height), "#f4ead5")
    d = ImageDraw.Draw(s)
    d.text((GAP, 14), title, font=big, fill="#0d0d0f")
    y = HEAD
    for (row_label, _), r in zip(rows, ims):
        d.text((GAP, y), row_label, font=small, fill="#0d0d0f")
        y += LABEL
        x = GAP
        for lab, im in r:
            d.text((x, y), lab, font=small, fill="#5a3a1e")
            s.paste(im, (x, y + LABEL))
            x += im.width + GAP
        y += LABEL + max(im.height for _, im in r) + GAP
    s.save(out / name, optimize=True)
    print(out / name, s.size)


for spot, words in [("square", "Main square (fountain)"), ("dock", "Fishing dock"), ("shops", "Volt Boba café (shops)")]:
    rows = []
    for size, label in [("667", "667×375"), ("844", "844×390"), ("zoom", "Zoom, DPR 3 (around the player)")]:
        rows.append((label, [(f"pen {lev}", src / f"{spot}-{size}-{k}.png") for k, lev in LEVELS]))
    sheet(f"Plaza line weight: {words}", rows, f"plaza-ink-{spot}.png")

# The trees: the owner's note (6 Dec) that their lines are still thick.
TREE_LEVELS = LEVELS + [("0.5", "0.5 (thinner still)")]
sheet(
    "Plaza line weight: trees and bushes (leaf rims and trunks on the pen)",
    [
        ("Zoom, DPR 3 (round tree, cherry tree)", [(f"pen {lev}", src / f"trees-zoom-{k}.png") for k, lev in TREE_LEVELS]),
        ("667×375", [(f"pen {lev}", src / f"trees-667-{k}.png") for k, lev in TREE_LEVELS]),
        ("844×390", [(f"pen {lev}", src / f"trees-844-{k}.png") for k, lev in TREE_LEVELS[:3]]),
        ("844×390, thinner still", [(f"pen {lev}", src / f"trees-844-{k}.png") for k, lev in TREE_LEVELS[3:]]),
    ],
    "plaza-ink-trees.png",
)

sheet(
    "Den (0.6) beside the Plaza, 667×375",
    [
        ("Same screen size", [("Lobby den (pen 0.6, today)", src / "den-667.png"), ("Plaza square, pen 0.6", src / "square-667-0.6.png"), ("Plaza square, pen 0.8", src / "square-667-0.8.png")]),
        ("Zoom, DPR 3", [("Lobby den (pen 0.6)", src / "den-zoom.png"), ("Plaza square, pen 0.6", src / "square-zoom-0.6.png"), ("Plaza square, pen 0.8", src / "square-zoom-0.8.png")]),
    ],
    "plaza-ink-den.png",
)
