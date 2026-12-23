"""Cut every frame of a glow-up recording out of its ground.

    python3 glowup-matte.py <dir>

Each raw-NNN-black.png / raw-NNN-white.png pair (one frame over black and
over white) becomes NNN.png with exact alpha, the same size as the raw
frames (no crop: the figure keeps its place from frame to frame). The raw
pairs are deleted after.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

d = sys.argv[1]
for black in sorted(glob.glob(os.path.join(d, "raw-*-black.png"))):
    white = black.replace("-black.png", "-white.png")
    b = np.asarray(Image.open(black).convert("RGB")).astype(np.float64)
    w = np.asarray(Image.open(white).convert("RGB")).astype(np.float64)
    a = np.clip(255 - (w - b).mean(axis=2), 0, 255)
    rgb = np.clip(b * 255 / np.where(a > 0, a, 1)[..., None], 0, 255)
    out = os.path.join(d, os.path.basename(black)[4:7] + ".png")
    Image.fromarray(np.dstack([rgb, a]).round().astype(np.uint8), "RGBA").save(out)
    os.remove(black)
    os.remove(white)
