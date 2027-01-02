"""Packs a raid arena's back wall and its two long sides, crisp, into the
picture of the world round it.

  python raid_strips.py <work folder> <painted folder> <model id>

What sides.py does for a duel court, for the strips of courts/raid-crisp.ts:
they lie in the part of the picture that the arena's floor covers, at no cost
in memory. Run after cut.py, for an arena whose layout has `strips`; it writes
the same <id>-around picture again, as large as the game draws it, with the
pieces in it.
"""
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
from noise import smooth
from PIL import Image

from cut import CRISP, qualities, read, window
from sides import MELT, grown


def from_far_edge(along, at, x, y):
    """How far each pixel lies inside the strip's edge away from the floor."""
    if along == "back":
        return np.broadcast_to((y - at["y"])[:, None], (len(y), len(x)))
    off = x - at["x"] if along == "left" else at["x"] + at["w"] - x
    return np.broadcast_to(off[None], (len(y), len(x)))


def piece(strip, painted, soft, bleed):
    """One piece with its `bleed` of real picture all round, melted into the
    soft picture on the side away from the floor."""
    (image, at, scale), cut, density = painted, strip["from"], strip["density"]
    x0, x1, y0, y1 = grown(strip["at"], bleed / density)
    size = round(cut["w"] + 2 * bleed), round(cut["h"] + 2 * bleed)
    crisp = window(image, at, scale, x0, x1, y0, y1).convert("RGB").resize(size, Image.LANCZOS).filter(CRISP)
    picture, (left, top), sharp = soft
    blurred = picture.resize(size, Image.BILINEAR, box=((x0 - left) * sharp, (y0 - top) * sharp, (x1 - left) * sharp, (y1 - top) * sharp))
    x, y = (np.linspace(a, b, n) for a, b, n in ((x0, x1, size[0]), (y0, y1, size[1])))
    share = smooth(0, MELT, from_far_edge(strip["along"], strip["at"], x, y))[..., None]
    mixed = np.asarray(crisp, np.float32) * share + np.asarray(blurred, np.float32) * (1 - share)
    return Image.fromarray((mixed + 0.5).astype(np.uint8))


def main(work, out, model):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    strips = layout["strips"]
    sharp, bleed = strips["soft"], strips["bleed"]
    around, at, _ = read(work, "around")
    size = round((at[1] - at[0]) * sharp), round((at[3] - at[2]) * sharp)
    around = around.convert("RGB").resize(size, Image.LANCZOS).filter(CRISP)
    soft = around.copy(), (at[0], at[2]), sharp
    painted = {part: read(work, part) for part in {s["part"] for s in strips["pieces"]}}
    for strip in strips["pieces"]:
        cut = piece(strip, painted[strip["part"]], soft, bleed)
        around.paste(cut, (strip["from"]["x"] - bleed, strip["from"]["y"] - bleed))
    path = os.path.join(out, f"{model}-around.webp")
    around.save(path, quality=qualities(layout["folder"])["around"], method=6)
    print(f"{model}-around.webp  {size[0]}x{size[1]}, its strips crisp  {os.path.getsize(path) / 1024:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:4])
