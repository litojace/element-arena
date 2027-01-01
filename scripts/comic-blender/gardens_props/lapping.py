"""What the lake shows of the boat under it: its near side upside down, dim
and torn by the ripples, and the water lapping bright along it. Drawn, not
rendered: it is seen through (paint/gardens-boat.ts reflection, ripples)."""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

MIDDLE, HALF, ACROSS = (240, 106), 200, 25   # the waterline, in the picture's pixels
HULL, LAP = (72, 62, 130), (176, 170, 236)
RINGS = ((1, 0.0, 1.0, 0.70, 2.0), (10, 0.06, 0.40, 0.45, 1.6), (12, 0.56, 0.93, 0.45, 1.6), (24, 0.18, 0.36, 0.26, 1.4))


def reflection(w, h, seed=27):
    y, x = np.mgrid[0:h, 0:w].astype(float)
    r = np.random.default_rng(seed)
    side = np.sqrt(np.clip(1 - ((x - MIDDLE[0]) / HALF) ** 2, 0, 1))
    under = y - (MIDDLE[1] + side * ACROSS)               # how far below the hull's edge
    wash = np.asarray(Image.fromarray((r.random((h // 3 + 1, w // 40 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255
    deep = np.clip(under / 34, 0, 1)
    alpha = np.clip((0.70 - wash - deep * 0.25) * 5, 0, 1) * (1 - deep) ** 1.2 * (under > -3) * np.clip(side * 4, 0, 1) * 0.62
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3], out[..., 3] = HULL, (alpha * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def laps(size):
    w, h = size
    big = Image.new("RGBA", (w * 4, h * 4), (*LAP, 0))
    for out, start, end, strong, wide in RINGS:
        one = Image.new("L", big.size, 0)
        n = 60
        line = []
        for i in range(n + 1):
            a = math.pi * (1 - (start + (end - start) * i / n))
            line.append((4 * (MIDDLE[0] + math.cos(a) * (HALF + out)), 4 * (MIDDLE[1] + math.sin(a) * (ACROSS + out * 0.5))))
        for i, (a, b) in enumerate(zip(line, line[1:])):  # each fades to its ends
            ImageDraw.Draw(one).line((a, b), fill=round(255 * min(1, strong * 1.35) * math.sin(math.pi * (i + 0.5) / n) ** 0.6), width=round(wide * 4))
        big = Image.alpha_composite(big, Image.merge("RGBA", [Image.new("L", big.size, c) for c in LAP] + [one]))
    small = big.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.4))
    return Image.alpha_composite(reflection(w, h), small)
