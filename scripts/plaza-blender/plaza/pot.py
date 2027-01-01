"""A terracotta pot by a house's door, its flowers in one color."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UNIT, UP, place
from kinds import LITTLE, THING
from plants import foliage
from plants.grove import blossom

from . import palette as P
from .boxes import spot
from .turned import turned

BLOOMS = ("#ff6f9a", "#ffd65b", "#c47dff", "#ffffff")
LEAF = foliage.Leaf((0.040, 0.058), 6, 0.08, lean=0.9, slim=0.62, droop=0.2, flat=0.4)
AT = (0, -7)


def pot(key):
    """`pot:<which color>`."""
    which = int(key.split(":")[1])
    r = np.random.default_rng(40 + which)
    s = kit.Shape("pot", which)
    oval = lambda q, up: (q, q * 0.62, up)
    s.use(kit.hue("#dd7d56", second="#b85f3e", mottle=0.10, bump=0.12, worn=0, vary=0, glow=0.10))
    turned(s, [oval(8, 0), oval(10.6, 13), oval(12.6, 13.2), oval(13, 17.6), oval(11.4, 18), oval(10.8, 15)], AT, 48)
    s.use(kit.hue("#5b4030", grain=60, worn=0, vary=0))
    turned(s, [oval(11, 15.6), (0.1, 0.1, 16)], AT, 32)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    a, h = r.uniform(0, math.tau, 150), r.uniform(0.05, 1, 150) ** 0.7
    out = np.stack([np.cos(a) * np.sqrt(1 - h ** 2), np.sin(a) * np.sqrt(1 - h ** 2), h], -1)
    tips = np.stack(place(out[:, 0] * 12, AT[1] + out[:, 1] * 8, 15 + out[:, 2] * 13), -1)
    kit.stand(foliage.mesh("pot leaves", *foliage.sprays(r, tips, out, out, np.clip(0.34 + 0.5 * h, 0, 1), LEAF), P.GREENS["green"]), (0, 0, 0), index=LITTLE)
    bloom = kit.Shape("pot flowers", which)
    for x, up in ((-8.5, 19), (7.5, 18.5), (-0.5, 21), (-4.5, 27), (5, 27.5), (11, 24)):
        blossom(bloom, spot(x, AT[1] + 9, up - 2), (x * 0.03, -1, 0.3), BLOOMS[which], 0.046, 0.34, UNIT / UP)
    return kit.stand(bloom.mesh(), (0, 0, 0), index=LITTLE)
