"""Fire: the great flames of the Peaks' braziers, once they burn again, and
the embers that rain on the canyon."""
import math

import numpy as np

import kit
from camera import GROUND
from kinds import FIRE
from kit import Shape, hue

from . import palette as P
from .props import BOWL


def burning(i, power):
    return hue(P.FLAME[i], second=P.FLAME[min(3, i + 1)], glow=power, mottle=0.10, worn=0, vary=0)


def tongue(s, x, y, wide, tall, lean, bend):
    """One tongue of flame in the picture's plane, tapering in a slow S."""
    left, right = [], []
    for i in range(23):
        u = i / 22
        c = x + lean * u ** 1.4 * tall + bend * (math.sin(u * math.pi * 1.7) * wide * 1.5 - u * u * wide * 0.9)
        w = wide * (math.sin(math.pi * min(1, 0.20 + 0.80 * u ** 0.62)) ** 1.1) * (1 - 0.25 * u) + 0.001
        left.append((c - w, tall * u))
        right.append((c + w, tall * u))
    s.slab(left[::-1][:-1] + left[:1] + right, y - 0.012, y + 0.012)


def flame(seed):
    """A brazier's fire, a unit tall from its coals."""
    s = Shape("flame", seed)
    side = 1 if seed % 2 else -1
    for i, (y, power, tongues) in enumerate((
            (0.05, 0.72, ((-0.17, 0.135, 0.60, -0.10, 0.7), (0.17, 0.13, 0.72, 0.10, -0.7), (0.01, 0.20, 0.98, 0.05, 0.7))),
            (0.0, 0.82, ((-0.13, 0.095, 0.42, -0.08, 0.7), (0.13, 0.09, 0.52, 0.08, -0.7), (0.0, 0.145, 0.74, 0.05, 0.7))),
            (-0.05, 1.0, ((-0.05, 0.07, 0.36, -0.06, 0.4), (0.06, 0.09, 0.50, 0.03, 0.5))),
            (-0.09, 1.0, ((0.02, 0.055, 0.28, 0.0, 0.4),)))):
        s.use(burning(i, power))
        for x, wide, tall, lean, bend in tongues:
            tongue(s, side * x, y, wide, tall, side * lean, side * bend)
    s.use(burning(1, 0.9))
    for x, z, r in ((0.16, 0.98, 0.022), (-0.20, 0.84, 0.018), (0.02, 1.08, 0.014)):
        s.ball((side * x, 0, z), r, (0.8, 0.5, 1.5), 2)
    return s.mesh()


def light_braziers(placements, foot):
    for i, p in enumerate(q for q in placements if q["kind"] in BOWL):
        x, y, z = foot(p)
        k = p["k"] * BOWL[p["kind"]]
        kit.stand(flame(i % 2 + 1), (x, y, z + 1.06 * k), (0.92 * k, k, 0.98 * k), 0, FIRE).visible_shadow = False


def ember_rain(x0, x1, seed=730, many=34):
    """Embers from the mountain, each with its trail behind it."""
    r = np.random.default_rng(seed)
    for i in range(many):
        s = Shape("ember", i)
        long, wide = float(r.uniform(0.16, 0.42)), float(r.uniform(0.010, 0.019))
        way = (0.42, 0.0, -0.91)
        s.use(burning(0, 0.7)).tube([tuple(-c * long * u for c in way) for u in (0, 0.3, 0.6, 1)], [wide * 0.75, wide * 0.6, wide * 0.35, 0.001], 6)
        s.use(burning(2, 1.0)).ball((0, 0, 0), wide, n=2)
        row, y = float(r.uniform(265, 520)), float(r.uniform(2.4, 4.0))
        kit.stand(s.mesh(), (float(r.uniform(x0, x1)), y, (GROUND.row(y, 0.0) - row) / 92.7), index=FIRE).visible_shadow = False
