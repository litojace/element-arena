"""Undo the fitting room's camera cut in a glow-up recording.

    python3 glowup-steady.py <dir>

When a move starts, the stage's camera zooms out at once to fit its effects
(shop-preview-layout.ts, shopPreviewCamera). The Reel wants the figure one
size on one feet line, so the cut is found (the biggest one-frame jump in
the figure's height in the first four frames of the move, marks.json), the scale
and centre are read from the two frames either side of it (the same pose,
one frame apart), and every frame after it is scaled back about that centre.
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image

d = sys.argv[1]
frames = sorted(glob.glob(os.path.join(d, "[0-9][0-9][0-9].png")))
marks = dict(json.load(open(os.path.join(d, "marks.json")))["marks"])
move = round(marks["victory"] * 30 / 1000)


def box(path):
    a = np.asarray(Image.open(path))[..., 3] > 128
    ys, xs = np.nonzero(a)
    return xs.min(), ys.min(), xs.max(), ys.max()


boxes = [box(f) for f in frames]
heights = [b[3] - b[1] for b in boxes]
# The cut comes with the move's first frames (not a pose later in it,
# like Duskveil's crouch).
jumps = [abs(heights[i] - heights[i - 1]) for i in range(move, move + 4)]
cut = move + int(np.argmax(jumps))
(x0, y0, x1, y1), (u0, v0, u1, v1) = boxes[cut - 1], boxes[cut]
s = ((u1 - u0) / (x1 - x0) + (v1 - v0) / (y1 - y0)) / 2
# The point the camera zoomed about: where p and s*(p - c) + c agree.
cx = (u0 - s * x0) / (1 - s)
cy = (v1 - s * y1) / (1 - s)
print(f"{d}: camera cut at frame {cut}, zoom {s:.3f} about ({cx:.0f}, {cy:.0f})")
for f in frames[cut:]:
    im = Image.open(f)
    k = 1 / s
    # Inverse map: output p comes from c + (p - c) * s.
    im = im.transform(
        im.size,
        Image.AFFINE,
        (s, 0, cx - cx * s, 0, s, cy - cy * s),
        resample=Image.BICUBIC,
    )
    im.save(f)
