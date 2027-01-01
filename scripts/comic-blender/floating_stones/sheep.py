"""A sheep cloud asleep on the turf: a cloud of wool with a dusky face, small
round ears, its lids down (the trail map's, drawn finer for a close look)."""
import math

import trailkit  # noqa: F401
import numpy as np
from kit import Shape, hue

LONG = 1.12  # nose to tail at size 1
LEG = 0.13    # how far its feet are under it, once up


def sheep(seed, awake=False):
    """Faces left, its nose at x = -0.62; one unit is about its length.
    `awake`: up on its feet, LEG under where it lies."""
    s, r = Shape("sheep-cloud", seed), np.random.default_rng(seed)
    wool = hue("#fff8f4", second="#efe0f2", rough=1, glow=0.20, mottle=0.06, bump=0.25, grain=26, worn=0, vary=0.02)
    s.use(wool).ball((0.05, 0, 0.23), 0.27, (1.55, 1.0, 0.86), 4, 0.05)
    for i in range(64):
        a, up = i * 2.4, 1 - 1.45 * (i + 0.5) / 64
        d = math.sqrt(max(0.0, 1 - up * up))
        big = r.uniform(0.078, 0.112)
        s.ball((0.05 + 0.385 * d * math.cos(a), 0.235 * d * math.sin(a), 0.225 + 0.205 * up), big, (1, 1, 0.92), 3, 0.06)
    face = hue("#5a4888", second="#6d5aa0", mottle=0.06, worn=0.1, vary=0)
    hx, hy, hz = -0.47, -0.10, 0.165
    s.use(face).ball((hx, hy, hz), 0.128, (0.98, 0.92, 1.06), 4)
    for sx in (-1, 1):
        s.move((hx + sx * 0.135, hy + 0.02, hz + 0.045), (0, sx * 0.55, 0))
        s.use(face).ball((0, 0, 0), 0.062, (1.25, 0.5, 0.62), 3)
        s.use(hue("#c78fb4", worn=0, vary=0)).ball((sx * 0.004, -0.018, -0.003), 0.040, (1.2, 0.42, 0.52), 2)
        s.move()
        ex = hx + sx * 0.052
        lid = [(ex + 0.030 * math.cos(a), hy - 0.121 + 0.02 * abs(math.cos(a)), hz + 0.004 - 0.020 * math.sin(a)) for a in np.linspace(0.1, math.pi - 0.1, 9)]
        if awake:
            s.use(hue("#fffaf4", worn=0, vary=0)).ball((ex, hy - 0.112, hz + 0.004), 0.027, (0.9, 0.4, 1.1), 3)
            s.use(hue("#2c2048", worn=0, vary=0)).ball((ex - 0.004, hy - 0.121, hz + 0.002), 0.017, (0.9, 0.4, 1.1), 3)
        else:
            s.use(hue("#f6ecff", worn=0, vary=0)).tube(lid, 0.0062, 6)
        s.use(hue("#e88fb4", worn=0, vary=0)).ball((hx + sx * 0.078, hy - 0.098, hz - 0.044), 0.021, (1, 0.35, 0.7), 2)
    s.use(wool)
    for dx, dy, dz, q in ((-0.06, -0.035, 0.112, 0.056), (0.0, -0.055, 0.128, 0.064), (0.062, -0.03, 0.110, 0.056), (0.0, 0.03, 0.135, 0.06)):
        s.ball((hx + dx, hy + dy, hz + dz), q, (1, 1, 0.9), 3, 0.05)
    s.use(face)
    if awake:
        for x, y in ((-0.20, -0.13), (0.26, -0.13), (-0.14, 0.12), (0.32, 0.12)):
            s.tube([(x, y, 0.12), (x, y, -LEG + 0.02), (x, y, -LEG)], [0.044, 0.040, 0.046], 12)
        return s.mesh()
    for x in (-0.20, 0.24):
        s.ball((x, -0.25, 0.034), 0.046, (1.55, 1, 0.75), 3)
    return s.mesh()
