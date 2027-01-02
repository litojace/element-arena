"""What lies before the King in the pond: its near water again, parted round
him, two rings of light on it, and the rim and ground before it, which hide
what of him reaches below (plaza-pond-near). Painted from the square's own
picture with the pond in it, so that it is the same water."""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

WATERLINE = (2938, 714, 134, 36)           # where he parts it: the middle, half sizes, in the frame
SIDES = (2760, 3150, 54)                   # from, to, and over how much it fades into the pond it lies on
LIGHT = (236, 240, 255)
LIT = ((0, 0.85), (13, 0.40))              # how far out each ring is, how strong


def near_water(pond, box):
    """`pond`: the picture cut at `box` (units of 3600 x 900)."""
    x0, y0, wide, _ = box
    k, (w, h) = pond.width / wide, pond.size
    x, y, rx, ry = WATERLINE
    rows, cols = np.mgrid[0:h, 0:w] / k
    cols, rows = cols + x0, rows + y0
    out = np.asarray(pond).astype(float)
    outside = np.hypot((cols - x) / rx, (rows - y) / ry)
    across = np.clip((cols - SIDES[0]) / SIDES[2], 0, 1) * np.clip((SIDES[1] - cols) / SIDES[2], 0, 1)
    out[..., 3] *= np.clip((outside - 1) * ry * k / 2 + 0.5, 0, 1) * np.clip((rows - y) * k + 0.5, 0, 1) * across
    water = Image.fromarray(out.round().astype(np.uint8))
    big = Image.new("L", (w * 4, h * 4), 0)
    for far, strong in LIT:
        points = [(4 * k * (x + math.cos(a) * (rx + far) - x0), 4 * k * (y + math.sin(a) * (ry + far * 0.45) - y0)) for a in np.linspace(0.06, math.pi - 0.06, 70)]
        for i, pair in enumerate(zip(points, points[1:])):   # it thins out to its ends
            ImageDraw.Draw(big).line(pair, fill=round(255 * strong * min(1, 4 * math.sin(math.pi * (i + 0.5) / 69))), width=round(3.2 * 4 * k))
    rings = Image.new("RGBA", (w, h), (*LIGHT, 0))
    rings.putalpha(big.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.5)))
    return Image.alpha_composite(water, rings)
