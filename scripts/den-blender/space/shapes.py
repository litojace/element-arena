"""Solids the deck's machines are made of."""
import math

import comickit  # noqa: F401
import numpy as np


def pillow(s, at, half, square=0.45, n=40):
    """A box with every edge and corner well rounded: the lower `square`, the
    boxier; 1 is a ball."""
    power = lambda v: math.copysign(abs(v) ** square, v)
    rows = []
    for lat in np.linspace(-math.pi / 2, math.pi / 2, n // 2 + 1):
        cz, sz = power(math.cos(lat)), power(math.sin(lat))
        rows.append([(at[0] + half[0] * cz * power(math.cos(lon)), at[1] + half[1] * cz * power(math.sin(lon)), at[2] + half[2] * sz) for lon in np.linspace(0, math.tau, n + 1)])
    return s.sheet(rows)


def arc(x, z, r, a0, a1, y, n=14, squash=1.0):
    """Points on a part of a circle that faces us."""
    return [(x + r * math.cos(a), y, z + r * squash * math.sin(a)) for a in np.linspace(a0, a1, n)]


def hazard(s, x0, x1, z0, z1, y0, y1, gold, black, wide=11.0):
    """A plate in slanting stripes, whole at its ends."""
    s.use(black).box(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), 0.6)
    tall = z1 - z0
    s.use(gold)
    u = x0 - tall
    while u < x1:
        cut = []
        for ua, za in ((u, z0), (u + wide, z0), (u + wide + tall, z1), (u + tall, z1)):
            cut.append((ua, za))
        cut = _between(cut, x0, x1)
        if len(cut) > 2:
            s.slab(cut, y0 - 0.5, y0 + 0.2)
        u += 2 * wide
    return s


def _between(ring, x0, x1):
    """A ring of points cut off at two upright lines."""
    for edge, keep in ((x0, 1), (x1, -1)):
        out = []
        for (xa, za), (xb, zb) in zip(ring, ring[1:] + ring[:1]):
            ina, inb = keep * (xa - edge) >= 0, keep * (xb - edge) >= 0
            if ina:
                out.append((xa, za))
            if ina != inb:
                t = (edge - xa) / (xb - xa)
                out.append((edge, za + (zb - za) * t))
        ring = out
        if not ring:
            break
    return ring
