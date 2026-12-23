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
# --close: a pair standing apart (the Storm Twins) is moved together, the
# one on the right drawn over the other, so both read larger in a tile.
close = "--close" in sys.argv
b = np.asarray(Image.open(black).convert("RGB")).astype(np.float64)
w = np.asarray(Image.open(white).convert("RGB")).astype(np.float64)
a = np.clip(255 - (w - b).mean(axis=2), 0, 255)
safe = np.where(a > 0, a, 1)[..., None]
rgb = np.clip(b * 255 / safe, 0, 255)
img = np.dstack([rgb, a]).round().astype(np.uint8)
if close:
    cols = np.nonzero((a > 2).any(axis=0))[0]
    gaps = np.nonzero(np.diff(cols) > 1)[0]
    if len(gaps):
        # The widest empty band of columns splits the pair.
        g = gaps[np.argmax(np.diff(cols)[gaps])]
        cut = (cols[g] + cols[g + 1]) // 2
        left, right = img[:, :cut].copy(), img[:, cut:].copy()
        shift = cols[g + 1] - cols[g] + 150  # close the gap, overlap 150 px
        h, w = img.shape[:2]
        lift = h // 3  # and up, so the two share more of one height
        canvas = np.zeros((h, w, 4), np.uint8)
        base = Image.fromarray(canvas, "RGBA")
        base.alpha_composite(Image.fromarray(left, "RGBA"), (0, 0))
        r = Image.fromarray(right, "RGBA")
        base.alpha_composite(r.crop((0, lift, r.width, r.height)), (cut - shift, 0))
        img = np.asarray(base)
        a = img[..., 3].astype(np.float64)
ys, xs = np.nonzero(a > 2)
pad = 8
crop = img[
    max(0, ys.min() - pad) : ys.max() + pad + 1,
    max(0, xs.min() - pad) : xs.max() + pad + 1,
]
Image.fromarray(crop, "RGBA").save(out)
