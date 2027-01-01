"""What the kitchen's things need past the kit's builder: rounder rounds, rods
that taper, balls, skins and outlines with round corners."""
import math

import courtkit  # noqa: F401
import built
from built import at
from kit import TAU

from game_view import GROUND_Y


class Built(built.Built):
    def round(self, x, y, profile, n=48, smooth=True, close=True):
        return super().round(x, y, profile, n, smooth, close)

    def rod(self, points, r, n=7):
        """As the kit's, and `r` may be one number for each point."""
        if not hasattr(r, "__len__"):
            return super().rod(points, r, n)
        return self.tube([at(*p) for p in points], [v / 100 for v in r], n)

    def ring(self, x, y, up, r, thick, n=48):
        """A level ring, as round in section as it is about its middle."""
        a, b, c = at(x, y, up)
        return self.tube([(a + r / 100 * math.cos(t), b + r / 100 * math.sin(t), c) for t in (i * TAU / n for i in range(n + 1))], thick / 100, 8, about=(0, 0, 1))

    def orb(self, x, y, up, r, squash=(1, 1, 1), n=3, rough=0.0):
        return self.ball(at(x, y, up), r / 100, squash, n, rough)

    def loft(self, rings, smooth=True):
        """A skin through closed rings of (x, y, up), the last one shut."""
        n = len(rings[0])
        v = [at(*p) for ring in rings for p in ring]
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rings) - 1) for i in range(n)]
        self.add(v, f, smooth)
        last = at(*(sum(p[a] for p in rings[-1]) / n for a in range(3)))
        k = (len(rings) - 1) * n
        return self.add([v[k + i] for i in range(n)] + [last], [(i, (i + 1) % n, n) for i in range(n)], smooth)


def rounded(x0, x1, back, front, corner, each=7, side=12):
    """A rectangle on the ground with round corners (px; a corner is round on
    the ground, so the camera squashes it). Goes round from the front right."""
    flat = corner * GROUND_Y
    middles = ((x1 - corner, front - flat, 0), (x0 + corner, front - flat, 1), (x0 + corner, back + flat, 2), (x1 - corner, back + flat, 3))
    out = []
    for a, b, q in middles:
        arc = [(a + corner * math.cos(t), b + flat * math.sin(t)) for t in (TAU / 4 * (q + i / each) for i in range(each + 1))]
        if out:
            (p, r), (u, v) = out[-1], arc[0]
            out += [(p + (u - p) * i / side, r + (v - r) * i / side) for i in range(1, side)]
        out += arc
    (p, r), (u, v) = out[-1], out[0]
    return out + [(p + (u - p) * i / side, r + (v - r) * i / side) for i in range(1, side)]


def drawn_in(ring, px):
    """The ring `px` further in on every side."""
    x = [p[0] for p in ring]
    y = [p[1] for p in ring]
    a, b = (min(x) + max(x)) / 2, (min(y) + max(y)) / 2
    w, h = (max(x) - min(x)) / 2, (max(y) - min(y)) / 2
    return [(a + (p - a) * (1 - px / w), b + (q - b) * (1 - px * GROUND_Y / h)) for p, q in ring]


def raised(ring, up):
    """The ring at a height: one number, or one for each point."""
    ups = up if hasattr(up, "__len__") else [up] * len(ring)
    return [(x, y, u) for (x, y), u in zip(ring, ups)]
