"""film-pairs.py FILMS OUT.png MOVE:FRAME[,FRAME...] ... : approved film (left) beside the joined one (right).

FILMS holds one folder a film, frames in it: <move>-frostbite-lake (approved) and the same with -joined.
Of the approved film, the frame nearest in time that matches best is taken: the camera glides, and no two
films catch it at the same moment."""
import glob, os, sys
import numpy as np
from PIL import Image, ImageDraw

BOX = (0.24, 0.12, 0.76, 0.72)  # the part of the screen the fight is in
films, out, wanted = sys.argv[1], sys.argv[2], sys.argv[3:]

def frames(name):
    found = sorted(glob.glob(os.path.join(films, name, "frames", "*.png")))
    if not found: sys.exit(f"film-pairs: no frames in {films}/{name}/frames")
    return found
def small(path): return np.asarray(Image.open(path).convert("RGB").resize((422, 195)), dtype=np.int16)

rows = []
for want in wanted:
    move, picks = want.split(":")
    name = move + "-frostbite-lake"
    slow = os.path.isdir(os.path.join(films, name + "-slow")) and move == "tidefin-2"
    before, after = frames(name + ("-slow" if slow else "")), frames(name + "-joined")
    step = round(len(before) / len(after))
    for j in map(int, picks.split(",")):
        near = range(max(0, j * step - 3), min(len(before), j * step + 4))
        best = min(near, key=lambda i: (np.abs(small(before[i]) - small(after[j])).max(2) > 40).mean())
        rows.append((f"{move}  frame {j}", before[best], after[j]))

w, h = 620, None
cells = []
for label, a, b in rows:
    pair = []
    for side, path in (("approved", a), ("joined", b)):
        im = Image.open(path).convert("RGB"); W, H = im.size
        im = im.crop((int(W * BOX[0]), int(H * BOX[1]), int(W * BOX[2]), int(H * BOX[3])))
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); h = im.height
        ImageDraw.Draw(im).text((6, 6), f"{side}: {label}", fill="red"); pair.append(im)
    cells.append(pair)
sheet = Image.new("RGB", (2 * w, h * len(cells)))
for r, pair in enumerate(cells):
    for c, im in enumerate(pair): sheet.paste(im, (c * w, r * h))
sheet.save(out)
