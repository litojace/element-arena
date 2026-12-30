"""Cuts a chapter's two painted layers into the pieces the game shows.

  python cut.py <work folder> <painted folder>

A whole layer would be one very big picture that a phone has to keep decoded;
in pieces it keeps only those in view. Rows where a layer has nothing (over
the near hills, under the far land) are left out. Writes
trail-<chapter>-<layer>[-before]-<n>.webp and pieces.json: where each lies, in
percent of the layer.
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image

# Pieces across, and how far each runs under the next (px): no seam shows
# where the browser rounds.
ACROSS = {"far": 2, "ground": 3}
LAYERS = ("far", "ground")
BEFORE = "-before"  # what trail-turns.ts names the pictures from before
UNDER = 4
QUALITY = 86


def read(work, layer):
    with open(os.path.join(work, layer + "-meta.json")) as f:
        meta = json.load(f)
    return Image.open(os.path.join(work, layer + ".png")), meta


def check(far, far_meta, ground, ground_meta):
    """The near hills must cover the far picture's foot all along."""
    row = round((far_meta["window"][3] - 6 - ground_meta["window"][2]) * ground_meta["scale"])
    alpha = np.asarray(ground)[row:, :, 3]
    if alpha.min() < 250:
        y, x = np.argwhere(alpha < 250)[0]
        raise SystemExit(f"cut.py: the ground is clear at x {x / ground_meta['scale']:.0f}, below the far land's foot")


def cut(image, meta, height, out):
    name = f"trail-{meta['chapter']}-{meta['layer']}{BEFORE if meta.get('before') else ''}"
    for old in glob.glob(os.path.join(out, name + "-[0-9].webp")) + glob.glob(os.path.join(out, name + ".webp")):
        os.remove(old)
    n, w = ACROSS[meta["layer"]], image.width
    _, wide, top, bottom = meta["window"]
    pieces = []
    for i in range(n):
        x0, x1 = round(i * w / n), min(w, round((i + 1) * w / n) + (UNDER if i < n - 1 else 0))
        file = f"{name}-{i + 1}"
        image.crop((x0, 0, x1, image.height)).save(os.path.join(out, file + ".webp"), quality=QUALITY, method=6)
        print(f"{file}.webp  {x1 - x0}x{image.height}  {os.path.getsize(os.path.join(out, file + '.webp')) // 1024} KB")
        share = lambda v, of: round(v / of * 100, 4)
        pieces.append(dict(file=file, left=share(x0, w), width=share(x1 - x0, w), top=share(top, height), height=share(bottom - top, height)))
    return name, dict(aspect=round(wide / height, 5), pieces=pieces)


def main(work, out):
    with open(os.path.join(work, "layout.json")) as f:
        height = json.load(f)["height"]
    names = [n for layer in LAYERS for n in (layer, layer + BEFORE) if os.path.exists(os.path.join(work, n + ".png"))]
    layers = {name: read(work, name) for name in names}
    for when in ("", BEFORE):
        check(*layers.get("far" + when, layers["far"]), *layers.get("ground" + when, layers["ground"]))
    path = os.path.join(out, "pieces.json")
    known = {}
    if os.path.exists(path):
        with open(path) as f:
            known = json.load(f)
    for image, meta in layers.values():
        name, where = cut(image, meta, height, out)
        known[name] = where
    with open(path, "w") as f:
        json.dump(dict(sorted(known.items())), f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main(*sys.argv[1:3])
