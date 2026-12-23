"""Cut a drawing out of its ground from two renders, on black and on white.

    python3 boss-matte.py black.png white.png out.png

Over black a pixel is a*c, over white a*c + (1 - a): their difference is
1 - a, and the black render divided by a is the colour. The result is
cropped to what is drawn (alpha over 2), with a little air round it.
"""
import sys

import numpy as np
from PIL import Image

black, white, out = sys.argv[1:4]
b = np.asarray(Image.open(black).convert("RGB")).astype(np.float64)
w = np.asarray(Image.open(white).convert("RGB")).astype(np.float64)
a = np.clip(255 - (w - b).mean(axis=2), 0, 255)
safe = np.where(a > 0, a, 1)[..., None]
rgb = np.clip(b * 255 / safe, 0, 255)
img = np.dstack([rgb, a]).round().astype(np.uint8)
ys, xs = np.nonzero(a > 2)
pad = 8
crop = img[
    max(0, ys.min() - pad) : ys.max() + pad + 1,
    max(0, xs.min() - pad) : xs.max() + pad + 1,
]
Image.fromarray(crop, "RGBA").save(out)
