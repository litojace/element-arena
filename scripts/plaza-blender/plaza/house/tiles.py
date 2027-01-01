"""Roofs of beaver-tail tiles, each one laid, on any flat slope."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np

from .. import palette as P

WIDE, ROW, THICK = 0.098, 0.092, 0.016   # a tile's width, how much of it shows, its thickness


def colors(roof):
    """A roof's tiles: its color, a little lighter, darker and mossier."""
    tone = lambda c, k: P.between(roof, c, k)
    made = [roof, roof, tone("#ffffff", 0.13), tone("#ffffff", 0.07), tone("#2a2438", 0.10), tone("#8aa05a", 0.16)]
    return [kit.hue(c, mottle=0.07, grain=12, bump=0.10, worn=0.14, vary=0) for c in made]


def _tile(w, h):
    """A tile's outline, its round tail toward the eave."""
    a = np.linspace(math.pi, math.tau, 9)
    tail = np.stack([w / 2 * np.cos(a), h * 0.34 * (1 + np.sin(a))], -1)
    return np.concatenate([tail, [(w / 2, h * 1.3), (-w / 2, h * 1.3)]])


def slope(s, foot, along, up, long, high, tiles, inside=lambda u, v: True):
    """Tiles a slope: `foot` its lower left corner, `along` the eave and `up`
    the slope (unit ways), `long` by `high`; only where `inside(u, v)`."""
    foot, along, up = (np.asarray(p, float) for p in (foot, along, up))
    out = np.cross(along, up)
    at = lambda u, v, w: foot + along * u + up * v + out * w
    rows = math.ceil(high / ROW)
    for j in range(rows):
        shift = (j % 2) * WIDE / 2
        for i in range(-1, math.ceil(long / WIDE) + 1):
            u, v = (i + 0.5) * WIDE + shift, j * ROW
            if not 0 <= u <= long or not inside(u, v + ROW * 0.45):
                continue
            ring = _tile(WIDE * 0.94, ROW)
            # Each lies on the one below it: its tail is lifted.
            lift = THICK * 1.5 + s.rnd.uniform(-0.002, 0.003)
            down = lambda q: lift * (1 - q[:, 1] / (ROW * 1.3))
            top = [tuple(at(u + q[0], v + q[1], w + THICK)) for q, w in zip(ring, down(ring))]
            low = [tuple(at(u + q[0], v + q[1], w)) for q, w in zip(ring, down(ring))]
            n = len(ring)
            s.use(tiles[s.rnd.randrange(len(tiles))])
            s.add(top + low, [tuple(range(n))] + [(i1, i1 + n, (i1 + 1) % n + n, (i1 + 1) % n) for i1 in range(n)])


def ridge(s, a, b, tiles, r=0.036):
    """Half-round caps from a to b, each a little over the next."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    n = max(2, round(float(np.linalg.norm(b - a)) / 0.12))
    for i in range(n):
        p, q = a + (b - a) * i / n, a + (b - a) * (i + 1.12) / n
        s.use(tiles[i % len(tiles)]).tube([tuple(p), tuple(q)], [r * 1.12, r * 0.94], 10)
