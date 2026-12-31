"""Cuts a court's painted parts into the pictures the game draws.

  python cut.py <work folder> <painted folder> <court id>

  <id>-floor   the bare floor, on its own for the results' stage
  <id>-dress   what the match adds to it: loose sand, the shade of the cover
  <id>-back    what stands past its back wall     <id>-front  below its front edge
  <id>-around  the wide surround                  <id>-cover  the cover, side by side
  <id>-cover.json  where each piece lies in that picture

Each is as sharp as a phone or a desktop shows it, which for the calm ground
is less than what it was painted at.
"""
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
from noise import smooth
from PIL import Image, ImageFilter
from scipy import ndimage as nd

# Picture px to a game px, and the WebP quality.
SHARP = dict(floor=(1.5, 84), dress=(1.5, 82), back=(2.0, 84), front=(2.0, 82), around=(0.5, 80), cover=(2.0, 90))
CRISP = ImageFilter.UnsharpMask(radius=1.0, percent=70, threshold=0)  # what making it smaller took
SPILL = 1.5  # px of the game a piece's ink may reach past its footprint
APART = 4  # px between two pieces of cover in their picture


def read(work, part):
    with open(os.path.join(work, part + "-meta.json")) as f:
        meta = json.load(f)
    return Image.open(os.path.join(work, part + ".png")), meta["window"], meta["scale"]


def window(image, meta_window, scale, x0, x1, y0, y1):
    """A part of a painted picture, by the game's px."""
    left, _, top, _ = meta_window
    return image.crop(tuple(round(v * scale) for v in (x0 - left, y0 - top, x1 - left, y1 - top)))


def added(bare, dressed):
    """What the dressed floor adds, as a picture to lay over the bare one:
    clear wherever the two are alike."""
    a, b = (np.asarray(i.convert("RGB"), np.float32) / 255 for i in (bare, dressed))
    size = a.shape[1] / 1600
    apart = nd.gaussian_filter(np.abs(a - b).max(-1), 1.2 * size)
    # Wide enough round each thing that its edge lies on ground both share.
    near = nd.gaussian_filter((nd.maximum_filter(apart, round(6 * size)) > 0.035).astype(np.float32), 2.0 * size)
    near = nd.binary_opening(near > 0.5, iterations=round(3 * size)).astype(np.float32)
    alpha = smooth(0.15, 0.85, nd.gaussian_filter(near, 2.5 * size))
    return Image.fromarray((np.dstack([b * (alpha > 0)[..., None], alpha]) * 255 + 0.5).astype(np.uint8), "RGBA")


def keep_in(piece, foot, sharp, name):
    """A piece of cover is drawn inside its solid footprint (the picture has
    the same room all round it). Above its back edge it would hide whoever
    stands behind it; past its sides it would look solid where it isn't."""
    room = (piece.width / sharp - foot["w"]) / 2
    solid = np.asarray(piece)[..., 3] > 128
    rows, columns = (np.flatnonzero(solid.any(axis)) / sharp - room for axis in (1, 0))
    over = {"above": -rows[0], "left": -columns[0], "right": columns[-1] + 1 / sharp - foot["w"]}
    print(f"{name}: past its footprint, in px: " + ", ".join(f"{side} {px:.1f}" for side, px in over.items()))
    if max(over.values()) > SPILL:
        raise SystemExit(f"{name} is drawn more than {SPILL} px outside its footprint {foot}: {over}")


def main(work, out, court):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    os.makedirs(out, exist_ok=True)
    total = 0

    def save(part, image, wide):
        nonlocal total
        sharp, quality = SHARP[part]
        size = round(wide * sharp), round(image.height * wide * sharp / image.width)
        path = os.path.join(out, f"{court}-{part}.webp")
        if part not in ("dress", "cover"):
            image = image.convert("RGB")
        image.resize(size, Image.LANCZOS).filter(CRISP).save(path, quality=quality, method=6, alpha_quality=90)
        total += os.path.getsize(path)
        print(f"{court}-{part}.webp  {size[0]}x{size[1]}  {os.path.getsize(path) / 1024:.0f} KB")

    whole, at, scale = read(work, "court")
    x0, x1, top, bottom = at
    floor = window(whole, at, scale, x0, x1, 0, 900)
    save("floor", floor, x1 - x0)
    save("back", window(whole, at, scale, x0, x1, top, 0), x1 - x0)
    save("front", window(whole, at, scale, x0, x1, 900, bottom), x1 - x0)
    save("dress", added(floor, read(work, "dress")[0].resize(floor.size, Image.LANCZOS)), x1 - x0)
    around, at, _ = read(work, "around")
    save("around", around, at[1] - at[0])

    sharp, pieces, places, x = SHARP["cover"][0], [], [], 0
    for i, foot in enumerate(layout["cover"]):
        image, at, _ = read(work, f"cover-{i}")
        size = round((at[1] - at[0]) * sharp), round((at[3] - at[2]) * sharp)
        pieces.append(image.resize(size, Image.LANCZOS))
        keep_in(pieces[-1], foot, sharp, f"cover-{i}")
        places.append(dict(foot=foot, **{"from": dict(x=x, y=0, w=size[0], h=size[1])}))
        x += size[0] + APART
    sheet = Image.new("RGBA", (x - APART, max(p.height for p in pieces)))
    for piece, place in zip(pieces, places):
        sheet.paste(piece, (place["from"]["x"], 0))
    save("cover", sheet, sheet.width / sharp)
    with open(os.path.join(out, f"{court}-cover.json"), "w") as f:
        json.dump(places, f, indent=2)
        f.write("\n")
    print(f"{court}: {total / 1024:.0f} KB in all")


if __name__ == "__main__":
    main(*sys.argv[1:4])
