"""Walls of fitted field stone: courses that wander, joints that lean, every
stone cut to its neighbors. A wall is built in its own plane: u along it, z up,
its face at y = 0 toward us; `s.move` sets where it stands."""
import math

import trailkit  # noqa: F401
import numpy as np

from . import stuff

PROUD, THICK = 0.026, 0.07


def block(s, corners, proud=PROUD, edge=0.016):
    """One stone: its outline (u, z) counter-clockwise, its rim worn round."""
    p = np.asarray(corners, float)
    to = p.mean(0) - p
    size = np.maximum(np.hypot(*to.T), 1e-6)
    ring = lambda k: p + to * np.minimum(0.45, k / size)[:, None]
    n, rows = len(p), ((ring(0), THICK), (ring(edge * 0.25), -proud * 0.45), (ring(edge * 1.35), -proud))
    v = [(u, y, z) for r, y in rows for u, z in r]
    f = [tuple(range(2 * n, 3 * n))] + [(k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for k in (0, n) for i in range(n)]
    s.add(v, f)


def rounded(corners, cut=0.16):
    """An outline with each corner taken off, more here, less there."""
    p = [np.asarray(q, float) for q in corners]
    out = []
    for i, q in enumerate(p):
        a, b = p[i - 1], p[(i + 1) % len(p)]
        out += [q + (a - q) * min(0.45, cut * 0.10 / max(np.hypot(*(a - q)), 1e-6)), q + (b - q) * min(0.45, cut * 0.10 / max(np.hypot(*(b - q)), 1e-6))]
    return out


def rubble(s, span, z0, z1, course=0.115, long=0.21, cuts=(), gap=0.012, tones=None):
    """Courses from z0 to z1. `span(z)` says from where to where the wall runs
    at that height; `cuts`: each `f(z)` a span left open (an arch), or None."""
    tones = tones or stuff.wall_stones()
    n = max(1, round((z1 - z0) / course))
    high, seed = (z1 - z0) / n, s.rnd.uniform(0, 9)
    bed = lambda j, u: z0 + high * j + (0 if j in (0, n) else 0.20 * high * math.sin(u * 5.1 + j * 2.3 + seed) + 0.10 * high * math.sin(u * 13 + j * 4.1))
    for j in range(n):
        mid = z0 + high * (j + 0.5)
        a, b = span(mid)
        spans = [(a, b)]
        for cut in cuts:
            c = cut(mid)
            if c:
                spans = [q for x, y in spans for q in ((x, min(y, c[0])), (max(x, c[1]), y)) if q[1] - q[0] > 0.03]
        for x0, x1 in spans:
            u = x0
            while u < x1 - 1e-6:
                w = long * s.rnd.uniform(0.6, 1.45)
                e = x1 if x1 - u - w < long * 0.45 else u + w
                lean = [0 if q in (x0, x1) else s.rnd.uniform(-0.16, 0.16) * high for q in (u, e)]
                k = gap / 2
                quad = [(u + k - lean[0], bed(j, u) + k), (e - k - lean[1], bed(j, e) + k), (e - k + lean[1], bed(j + 1, e) - k), (u + k + lean[0], bed(j + 1, u) - k)]
                s.use(s.rnd.choice(tones))
                block(s, rounded(quad, s.rnd.uniform(0.12, 0.34)), PROUD * s.rnd.uniform(0.6, 1.35))
                u = e


def arch(u, z, half, tall, steps=14):
    """An arched opening's outline, counter-clockwise from its left foot at
    (u, z): straight sides, a half-round head."""
    spring = z + tall - half
    return [(u - half, z), (u + half, z)] + [(u + half * math.cos(t), spring + half * math.sin(t)) for t in (math.pi * i / steps for i in range(steps + 1))]


def opening(u, z, half, tall):
    """The span that arch leaves open at each height, for `rubble`."""
    def cut(h):
        spring = z + tall - half
        if not z <= h <= z + tall:
            return None
        w = half if h < spring else math.sqrt(max(0.0, half ** 2 - (h - spring) ** 2))
        return u - w, u + w
    return cut


def ring(s, u, z, half, tall, band, n=9, proud=0.045):
    """The cut stones round an arched opening, the keystone a little prouder."""
    pale, spring = stuff.dressed(), z + tall - half
    joint = 0.02
    for i in range(n):
        a, b = math.pi * (i + joint) / n, math.pi * (i + 1 - joint) / n
        r1 = half + band * (1.22 if i == n // 2 else 1.0)
        pts = [(u + r * math.cos(t), spring + r * math.sin(t)) for r, ts in ((half, (b, (a + b) / 2, a)), (r1, (a, (a + b) / 2, b))) for t in ts]
        s.use(pale[i % 2])
        block(s, pts, proud * (1.25 if i == n // 2 else 1.0), 0.010)
    m = max(1, round((spring - z) / 0.16))
    for side in (-1, 1):
        for j in range(m):
            wide = band * (1.18 if j % 2 else 0.95)
            x0, x1 = sorted((u + side * half, u + side * (half + wide)))
            z0, z1 = z + (spring - z) * j / m + 0.005, z + (spring - z) * (j + 1) / m - 0.005
            s.use(pale[(j + 1) % 2])
            block(s, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], proud, 0.010)


def reveal(s, u, z, half, tall, deep, material):
    """The sides of an opening, back into the wall."""
    line = arch(u, z, half, tall)
    line = line[1:] + line[:1]
    s.use(material).sheet([[(a, y, b) for a, b in line] for y in (-0.01, deep)], smooth=False, both=True)
