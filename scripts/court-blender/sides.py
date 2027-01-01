"""Packs a court's two long edges, crisp, into the picture of its surround.

  python sides.py <work folder> <painted folder> <model id>

The surround is half as sharp as the court, and the game never draws its
middle, which lies under the court's own pictures. So the strips right beside
the court (sharpSides in court-frame.ts) are painted finer and laid there, in
pieces, at no cost in memory. Run after cut.py, for a court whose layout has
`sides`; it writes the same <id>-around picture again with the pieces in it.
"""
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
from noise import smooth
from PIL import Image

from cut import CRISP, SHARP, qualities, read, window

MELT = 16  # px of the game over which a strip's far side goes as soft as what it meets


def grown(rect, by):
    return rect["x"] - by, rect["x"] + rect["w"] + by, rect["y"] - by, rect["y"] + rect["h"] + by


def piece(strip, soft, court_wide):
    """One piece with its `bleed` of real picture all round, melted into the
    soft surround on the side away from the court."""
    (image, at, scale), at_px, bleed = strip["painted"], strip["from"], strip["bleed"]
    density = at_px["w"] / strip["at"]["w"]
    x0, x1, y0, y1 = grown(strip["at"], bleed / density)
    size = round(at_px["w"] + 2 * bleed), round(at_px["h"] + 2 * bleed)
    crisp = window(image, at, scale, x0, x1, y0, y1).convert("RGB").resize(size, Image.LANCZOS).filter(CRISP)
    picture, origin, soft_scale = soft
    box = tuple((v - o) * soft_scale for v, o in zip((x0, y0, x1, y1), (*origin, *origin)))
    blurred = picture.resize(size, Image.BILINEAR, box=box)
    left, right = strip["at"]["x"], strip["at"]["x"] + strip["at"]["w"]
    across = np.linspace(x0, x1, size[0])
    from_far_side = across - left if left < court_wide / 2 else right - across
    share = smooth(0, MELT, from_far_side)[None, :, None]
    mixed = np.asarray(crisp, np.float32) * share + np.asarray(blurred, np.float32) * (1 - share)
    return Image.fromarray((mixed + 0.5).astype(np.uint8))


def main(work, out, model):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    around, at, _ = read(work, "around")
    sharp = SHARP["around"][0]
    size = round((at[1] - at[0]) * sharp), round((at[3] - at[2]) * sharp)
    around = around.convert("RGB").resize(size, Image.LANCZOS).filter(CRISP)
    soft = around.copy(), (at[0], at[2]), sharp
    painted = {part: read(work, part) for part in {s["part"] for s in layout["sides"]}}
    for strip in layout["sides"]:
        cut = piece({**strip, "painted": painted[strip["part"]]}, soft, layout["wide"])
        around.paste(cut, (strip["from"]["x"] - strip["bleed"], strip["from"]["y"] - strip["bleed"]))
    path = os.path.join(out, f"{model}-around.webp")
    around.save(path, quality=qualities(layout["folder"])["around"], method=6)
    print(f"{model}-around.webp  {size[0]}x{size[1]}, its sides crisp  {os.path.getsize(path) / 1024:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:4])
