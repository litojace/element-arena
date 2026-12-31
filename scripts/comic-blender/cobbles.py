"""A street of cobbles: a honeycomb pulled out of true, each cell a worn
stone with a joint round it."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kit import Shape, hue

from paved import stone


def cells(x0, x1, y0, y1, size, seed, loose=0.24):
    """Their corners, counter-clockwise; neighbours share theirs."""
    r = np.random.default_rng(seed)
    w, h = size, size * math.sqrt(3) / 2
    nudged = {}

    def corner(i, j, k):
        a = math.radians(60 * k - 30)
        x, y = (i + 0.5 * (j % 2)) * w + w / math.sqrt(3) * math.cos(a), j * h + w / math.sqrt(3) * math.sin(a)
        key = (round(x / w * 12), round(y / w * 12))
        if key not in nudged:
            nudged[key] = (x + r.uniform(-loose, loose) * w * 0.8, y + r.uniform(-loose, loose) * w * 0.8)
        return nudged[key]

    for j in range(math.floor(y0 / h), math.ceil(y1 / h) + 1):
        for i in range(math.floor(x0 / w), math.ceil(x1 / w) + 1):
            yield [corner(i, j, k) for k in range(6)]


def street(name, tones, joint, seen, area, size=0.26, seed=3, index=None, gap=0.012, joints=True):
    """`area`: x0, x1, y0, y1; `seen(x, y)`: leave out what nobody
    sees or needs; `joints`: lay what lies between them too."""
    s = Shape(name, seed)
    stuff = [hue(tone, mottle=0.2, grain=16, bump=0.45, worn=0.45) for tone in tones]
    for corners in cells(*area, size, seed):
        p = np.asarray(corners)
        mid = p.mean(0)
        if not (area[2] <= mid[1] <= area[3] and seen(*mid)):
            continue
        away = mid - p
        p = p + away * (gap / np.maximum(np.hypot(*away.T), 1e-6))[:, None]
        stone(s.use(s.rnd.choice(stuff)), p, s.rnd.uniform(-0.007, 0.007), edge=0.017)
    kit.stand(s.mesh(), (0, 0, 0), index=index)
    if not joints:
        return
    s = Shape(name + "-joints").use(hue(joint[0], second=joint[1], mottle=0.35, grain=40, bump=0.8, worn=0, vary=0))
    s.box(((area[0] + area[1]) / 2, (area[2] + area[3]) / 2, -0.032), (area[1] - area[0], area[3] - area[2], 0.03), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=index)
