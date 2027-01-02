"""Ivy hanging down a wall or a pier: strands with their leaves, the middle
ones the longest. Every leaf grows from a strand, every strand from the top."""
import math

from gardens import palette as P
from nature import leaflet, leaves
from kit import hue

STEP = 0.050  # between two leaves of a strand


def _along(path, step):
    """Points every `step` down a path of corners."""
    for a, b in zip(path, path[1:]):
        far = math.dist(a, b)
        for i in range(max(1, round(far / step))):
            t = i / max(1, round(far / step))
            yield tuple(p + (q - p) * t for p, q in zip(a, b))


def ivy(s, over, wide, drop, strands):
    """`over`: where it grows across the top, its corners from the back to the
    edge it hangs from, each (x, y, z); then `drop` straight down."""
    r, tones = s.rnd, leaves(P.HEDGE)
    stem = hue("#33433f", worn=0, vary=0)
    for i in range(strands):
        aside = (i + r.uniform(0.2, 0.8)) / strands - 0.5
        low = drop * (1 - 1.5 * abs(aside)) * r.uniform(0.55, 1.0)
        x, y, z = over[-1]
        sway = r.uniform(-0.05, 0.05)
        path = [(a + aside * wide, b, c) for a, b, c in over]
        path += [(x + aside * wide + sway * k, y, z - low * k) for k in (0.5, 1.0)]
        s.use(stem).tube(path, 0.007, 5)
        for at in _along(path, STEP):
            for side in (-1, 1):
                out = (side * r.uniform(0.4, 1.0), -0.5, r.uniform(-0.9, 0.1))
                n = math.hypot(*out)
                s.use(tones[r.choice((0, 1, 2, 2))])
                leaflet(s, (at[0] + side * r.uniform(0.010, 0.035), at[1] - 0.012, at[2]), [o / n for o in out], r.uniform(0.075, 0.120))
