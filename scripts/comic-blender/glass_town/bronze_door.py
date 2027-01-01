"""The Sun Atrium's bronze: a panel in its raised frame, a gilt sun in it. `k`
is one of the comic's picture units in Blender's, where the door stands."""
import math

import trailkit  # noqa: F401
from kit import hue
from promenade.props import gilt


def bronze(col="#a26a38"):
    return hue(col, second="#c48a50", rough=0.38, mottle=0.16, worn=0.5, vary=0)


def sun(s, x, y, z, r):
    s.use(gilt()).ball((x, y, z), 0.42 * r, (1, 0.35, 1), 4)
    for i in range(12):
        a, half, long = math.tau * i / 12, 0.12, 1.0 if i % 2 else 0.86
        ring = lambda q, t: (x + q * r * math.cos(t), z + q * r * math.sin(t))
        (x0, z0), (x1, z1), (x2, z2) = ring(0.47, a - half * 1.7), ring(0.47, a + half * 1.7), ring(long, a)
        mx, mz = ring(0.56, a)
        s.add([(x0, y, z0), (x1, y, z1), (x2, y, z2), (mx, y - 0.05 * r, mz)], [(0, 3, 2), (3, 1, 2), (0, 1, 3)])


def panel(s, x, z, y, k):
    """Between two points across and two up, on a leaf whose face is at y."""
    (x0, x1), (z0, z1) = x, z
    for grow, out, col in ((0, 14, "#8a5a30"), (-15, 4, "#b87c44")):
        s.use(bronze(col)).box(((x0 + x1) / 2, y - out * k / 2, (z0 + z1) / 2), (x1 - x0 + 2 * grow * k, out * k, z1 - z0 + 2 * grow * k), 0.004)
    s.use(bronze("#7c4f2a"))
    corners = ((x0, z0), (x1, z0), (x1, z1), (x0, z1))
    for (a, b), (c, d) in zip(corners, corners[1:] + corners[:1]):
        s.tube([(a, y - 12 * k, b), (c, y - 12 * k, d)], 7 * k, 10)
    sun(s, (x0 + x1) / 2, y - 15 * k, (z0 + z1) / 2, 0.27 * (z1 - z0))
