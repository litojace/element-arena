"""The town's sunglasses: round pairs and cat's eyes, in every color it likes."""
import math

import trailkit  # noqa: F401
from kit import hue
from mathutils import Euler, Matrix, Vector

FRAMES = ("#e0a83e", "#eda28c", "#b498dc", "#fbf4ea", "#9ccdb4", "#8a4f3a", "#a6bbe0")


def rim(kind):
    """One lens's outline, seen from the front, its middle at 0 and about one
    across; the outer corner is on the right."""
    ring = [math.tau * i / 36 for i in range(36)]
    if kind == "round":
        return [(0.50 * math.cos(a), 0.44 * math.sin(a)) for a in ring]
    lift = lambda a: 0.26 * max(0.0, math.cos(a - 0.62)) ** 5
    return [((0.50 + lift(a)) * math.cos(a), (0.38 + lift(a)) * math.sin(a) + (0.05 if math.sin(a) > 0 else 0)) for a in ring]


def pair(s, at, wide, i, turn=(0, 0, 0), arms=True):
    """A pair `wide` across, standing in the picture's plane at `at` (the middle
    of its bridge); `i` picks its color and its shape."""
    kept, k = s.m.copy(), wide / 2.32
    s.m = kept @ Matrix.LocRotScale(Vector(at), Euler(turn), Vector((k, k, k)))
    frame = hue(FRAMES[i % len(FRAMES)], second="#fff4e2", rough=0.25, mottle=0.06, bump=0.02, worn=0.15, vary=0)
    lens = hue("#4c3a5e", second="#6d5680", rough=0.10, mottle=0.12, bump=0.0, worn=0, vary=0)
    shine = hue("#b9a6cc", second="#d8cbe6", rough=0.2, glow=0.10, bump=0.0, worn=0, vary=0)
    line = rim("round" if i % 2 == 0 else "cat")
    for side in (-1, 1):
        ring = [(side * (0.62 + x), 0, z) for x, z in line]
        ring = ring if side > 0 else ring[::-1]
        s.use(frame).tube(ring + ring[:2], 0.088, 8)
        s.use(lens).slab([(x, z) for x, _, z in ring], -0.015, 0.03)
        s.use(shine).slab([(side * 0.62 + u - 0.10, v) for u, v in ((-0.20, -0.18), (-0.09, -0.18), (0.06, 0.20), (-0.05, 0.20))], -0.022, 0.0)
        if arms:
            x, z = side * (1.10 if i % 2 == 0 else 1.20), 0.10 if i % 2 == 0 else 0.26
            s.use(frame).tube([(x, 0.02, z), (x, 0.8, z), (x * 0.97, 1.05, z - 0.18)], [0.055, 0.045, 0.040], 6)
    s.use(frame).tube([(-0.17, -0.01, 0.10), (-0.07, -0.05, 0.19), (0.07, -0.05, 0.19), (0.17, -0.01, 0.10)], 0.065, 8)
    s.m = kept


def basketful(s, at, k, seed=0):
    """A woven basket heaped with everybody's; `k` how wide its mouth is."""
    x0, y0, z0 = at
    cane = [hue(c, second="#8f6638", grain=30, bump=0.5, worn=0.3, vary=0) for c in ("#cc9d62", "#b98a50")]
    p = lambda r, z: (r * k, z * k)
    s.use(cane[1]).lathe([p(0.36, 0.0), p(0.37, 0.02), p(0.47, 0.50), p(0.42, 0.50), p(0.36, 0.30)], 40, at, close=False)
    rows, n = 6, 22
    for j in range(rows):  # its weave: every other strand in front
        r, z = 0.375 + 0.10 * (j + 0.5) / rows, 0.02 + 0.44 * (j + 0.5) / rows
        for i in range(n):
            a = math.tau * (i + 0.5 * (j % 2)) / n
            b = [a + math.tau * u / n for u in (-0.42, -0.15, 0.15, 0.42)]
            s.use(cane[(i + j) % 2]).tube([(x0 + k * (r + o) * math.cos(q), y0 + k * (r + o) * math.sin(q), z0 + k * z) for q, o in zip(b, (0.0, 0.022, 0.022, 0.0))], 0.030 * k, 6)
    s.use(cane[0]).tube([(x0 + 0.47 * k * math.cos(a), y0 + 0.47 * k * math.sin(a), z0 + 0.50 * k) for a in [math.tau * i / 40 for i in range(41)]], 0.034 * k, 8)
    r = s.rnd
    for i in range(13):
        a, d = i * 2.4 + seed, 0.30 * math.sqrt((i + 0.5) / 13)
        pair(s, (x0 + k * d * math.cos(a), y0 + k * d * math.sin(a) * 0.8 - 0.04 * k, z0 + k * (0.76 - d * 0.75)), 0.40 * k, i + seed, (r.uniform(-0.5, 0.1), r.uniform(-0.45, 0.45), r.uniform(-0.4, 0.4)), arms=False)
