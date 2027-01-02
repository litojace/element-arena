"""The crater behind the camp: a lake of fire far down, half under a dark crust
that drifts on it in plates. All the arena's glow is here."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan
from .columns import SQUASH, cut


def lake():
    c = plan.CRATER
    s = Built("lake")
    s.use(P.fire()).face([(c["x"] + c["wide"] * math.cos(-t), c["y"] + c["deep"] * math.sin(-t), c["up"]) for t in (2 * math.pi * k / 60 for k in range(60))][::-1])
    s.done()


def drift(x, y):
    """How far the crust has torn and slid at a spot: the two sides of a crack bend alike."""
    a = 15 * math.sin(x / 47 + 1.3 * math.sin(y / 61)) + 8 * math.sin(x / 19 + y / 23) + 4 * math.sin(x / 8.1 - y / 9.7)
    b = 15 * math.sin(y / 43 + 1.3 * math.sin(x / 57 + 2)) + 8 * math.sin(y / 17 - x / 21 + 1) + 4 * math.sin(y / 7.3 + x / 8.9)
    return x + a, y + b


def middles():
    """The plates' middles (px across, px of true ground), no two near each other."""
    c, r, out = plan.CRATER, np.random.default_rng(11), []
    for _ in range(4000):
        x, y = r.uniform(-1.25, 1.25) * c["wide"], r.uniform(-1.25, 1.25) * c["deep"] / SQUASH
        # Big ones toward the rim, where it has cooled longest.
        far = math.hypot(x / c["wide"], y * SQUASH / c["deep"])
        if far < 1.25 and all(math.hypot(x - a, y - b) > 120 + 120 * far for a, b in out):
            out.append((x, y))
    return [(c["x"] + x, c["y"] / SQUASH + y) for x, y in out]


def plates():
    """Crust in big dark plates, fire in the uneven cracks between them: open in
    the lake's middle, closed and dark at its rim."""
    c, spots = plan.CRATER, middles()
    s = Built("crust")
    s.use(P.crust())
    for a, b in spots:
        ring = [(a - 500, b - 500), (a + 500, b - 500), (a + 500, b + 500), (a - 500, b + 500)]
        for u, v in spots:
            if (u, v) != (a, b):
                ring = cut(ring, (a + u) / 2, (b + v) / 2, u - a, v - b)
        edge = [(p + (q - p) * k / 14, r + (t - r) * k / 14) for (p, r), (q, t) in zip(ring, ring[1:] + ring[:1]) for k in range(14)]
        torn = []
        for x, y in edge:
            far = math.hypot((x - c["x"]) / c["wide"], (y * SQUASH - c["y"]) / c["deep"])
            # Half a crack's width: some stretches nearly shut, some gape.
            open_ = max(0.0, 1 - far) * (3 + 15 * max(0.0, 0.5 + 0.5 * math.sin(x / 71 + 2 * math.sin(y / 83))) ** 2)
            long = max(1, math.hypot(x - a, y - b))
            u, v = drift(a + (x - a) * (1 - open_ / long), b + (y - b) * (1 - open_ / long))
            # None of it past the lake's shore.
            out = max(1.0, math.hypot((u - c["x"]) / c["wide"], (v * SQUASH - c["y"]) / c["deep"]))
            torn.append((c["x"] + (u - c["x"]) / out, c["y"] + (v * SQUASH - c["y"]) / out))
        if sum(p * t - q * r for (p, r), (q, t) in zip(torn, torn[1:] + torn[:1])) > 0:
            torn = torn[::-1]
        n, low, high = len(torn), c["up"] - 4, c["up"] + 4
        s.add([at(x, y, up) for up in (low, high) for x, y in torn], [*((m, (m + 1) % n, n + (m + 1) % n, n + m) for m in range(n)), tuple(range(n, 2 * n))])
    s.done()


def build():
    lake()
    plates()
