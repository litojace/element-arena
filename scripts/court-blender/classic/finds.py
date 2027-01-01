"""What the wind has left on the deck: a few bamboo leaves and petals, lying
flat along its edges, where nobody fights."""
import math

import courtkit  # noqa: F401
import numpy as np
from kinds import LITTLE

from . import palette as P
from .bamboo import greens
from .build import Built, at
from .ground import BACK, FIELD, FRONT, MIDDLE

LEAVES, PETALS = 30, 22
DRY = "#a9a24f", "#c2b565", "#8a9a48"


def edge_spot(rnd):
    """A place on the deck outside the training field."""
    while True:
        x, y = rnd.uniform(-10, 1610), rnd.uniform(BACK + 14, FRONT - 16)
        if abs(x - MIDDLE[0]) > FIELD[0] + 40 or abs(y - MIDDLE[1]) > FIELD[1] + 24:
            return x, y


def lying(s, x, y, way, outline):
    c, n = math.cos(way), math.sin(way)
    s.add([at(x + c * a - n * b, y + (n * a + c * b) * 0.65, 1.2 + lift) for a, b, lift in outline], [tuple(range(len(outline)))])


def stand():
    rnd = np.random.default_rng(41)
    s = Built("finds", 1)
    tones = greens(DRY)
    for _ in range(LEAVES):
        x, y = edge_spot(rnd)
        long = rnd.uniform(13, 19)
        lying(s.use(tones[rnd.integers(3)]), x, y, rnd.uniform(0, math.tau), [(0, 0, 0), (long * 0.3, -1.5, 0.5), (long * 0.6, -1.2, 0.8), (long, 0, 0.2), (long * 0.6, 1.2, 0.3), (long * 0.3, 1.5, 0.1)])
    for _ in range(PETALS):
        x, y = edge_spot(rnd)
        r = rnd.uniform(2.6, 3.6)
        lying(s.use(P.plain(P.PETAL[rnd.integers(2)], worn=0)), x, y, rnd.uniform(0, math.tau), [(-r, 0, 0), (-r * 0.3, -r * 0.7, 0.4), (r * 0.7, -r * 0.6, 0.6), (r * 0.55, 0, 0.5), (r * 0.7, r * 0.6, 0.4), (-r * 0.3, r * 0.7, 0.2)])
    s.done(LITTLE)
