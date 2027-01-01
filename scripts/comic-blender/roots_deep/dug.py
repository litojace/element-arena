"""Earth somebody dug: a heap with its slopes run down smooth, clods and a few
stones on it."""
import math

import trailkit  # noqa: F401
import kit
from kit import Shape
from roots import palette as P
from roots.earth import stone


def heap(seed, wide=1.0, tall=0.35, clods=170):
    """`wide` across at its foot, two thirds as deep."""
    s = Shape("dug-heap", seed)
    r = s.rnd
    soils = [kit.painted(f"dug-earth-{i}", c, second=d, mottle=0.22, grain=18, bump=0.9, worn=0.05, vary=0) for i, (c, d) in enumerate((("#7d573f", "#5e3f2f"), ("#76523c", "#8a6248")))]
    slope = lambda d: tall * (0.5 + 0.5 * math.cos(math.pi * min(1.0, d))) ** 0.85
    rows = []
    for j in range(17):
        d = 1.02 * (1 - j / 16)
        row = []
        for i in range(73):
            a = i * math.tau / 72
            out = d * (1 + 0.07 * math.sin(3 * a + seed) + 0.05 * math.sin(7 * a + 2 * seed))
            row.append((out * wide / 2 * math.cos(a), out * wide / 3 * math.sin(a), slope(d) * (1 + 0.10 * math.sin(5 * a + 9 * d + seed)) - 0.02 * d))
        rows.append(row)
    s.use(soils[0]).sheet(rows)
    for i in range(clods):
        a, d = r.uniform(0, math.tau), r.random() ** 0.6 * 1.12
        q = wide * (r.uniform(0.010, 0.030) + (0.022 if i % 9 == 0 else 0))
        s.use(stone(i) if i % 11 == 0 else soils[i % 2]).ball((d * wide / 2 * math.cos(a), d * wide / 3 * math.sin(a), slope(d) + q * 0.15), q, (1.25, 1, 0.75), 2, 0.4)
    return s.mesh()
