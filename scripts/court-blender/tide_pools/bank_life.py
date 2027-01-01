"""What lives on the bank behind the court, where nobody fights: small blue and
yellow flowers in clumps, dragonflies over the reeds, fireflies in the dusk."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import FIRE, LITTLE

from game_view import place

from . import blades, plants
from . import palette as P
from .beyond import FROG, HUT, WILLOWS
from .land import BACK, height, on

# How far a clump keeps from what stands on the bank (px across).
CLEAR = 46
# Dragonflies (px across, px down, px above the land, which way they face).
DRAGONFLIES = (-330, -58, 40, 0.5), (182, -52, 36, -0.4), (372, -34, 44, 2.7), (612, -60, 38, 0.3), (905, -40, 42, -0.5), (1002, -62, 34, 2.9), (1262, -52, 40, 0.4), (1480, -34, 46, 3.4), (1700, -56, 38, -0.3), (2010, -46, 40, 2.8)


def _flower(s, at, big, tone):
    """Five round petals about a pale heart, turned up and a little to us."""
    x, y, z = at
    s.use(plants.petal_skin(tone))
    for k in range(5):
        a = k * math.tau / 5 + 0.3
        s.ball((x + big * 0.62 * math.cos(a), y - 0.004, z + big * 0.62 * math.sin(a)), big * 0.46, (1, 0.5, 1), 1)
    s.use(plants.petal_skin(P.FLOWER_HEART)).ball((x, y - big * 0.45, z), big * 0.30, (1, 0.6, 1), 1)


def flowers(seed=371):
    """Clumps of forget-me-nots and marsh marigolds along the bank's front."""
    r = np.random.default_rng(seed)
    s = kit.Shape("bank-flowers", seed)
    feet, stems = [], []
    taken = [HUT[0], FROG[0], *(w[0] for w in WILLOWS)]
    x = -790.0
    while x < 2390:
        x += float(r.uniform(62, 128))
        if min(abs(x - t) for t in taken) < CLEAR:
            continue
        y = float(r.uniform(BACK - 44, BACK - 22))
        tone = P.BANK_FLOWERS[int(r.random() > 0.58)]
        for _ in range(int(r.integers(6, 10))):
            a, b = x + float(r.normal(0, 8.5)), y + float(r.uniform(-4, 4))
            up = height(a, b)
            tall = float(r.uniform(14, 22))
            _flower(s, tuple(float(v) for v in place(a, b, up + tall)), float(r.uniform(0.024, 0.032)), tone)
            feet.append(place(a, b, up))
            stems.append((0.0, 0.0, tall / 76))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    blades.leaves("bank-stems", np.array(feet, float), np.array(stems), 0.012, P.GRASS, seed + 1)


def _dragonfly(tone):
    """One along x, a unit long: a thin jointed body, a round head, four wings."""
    s = kit.Shape("dragonfly" + tone, 47)
    s.use(plants.petal_skin(P.WING))
    for side in (-1, 1):
        for root, tip in ((0.16, 0.30), (0.05, -0.12)):
            rows = []
            for u in (0, 0.3, 0.6, 0.85, 1.0):
                half = 0.085 * math.sin(math.pi * min(0.94, 0.22 + 0.72 * u))
                middle = root + (tip - root) * u
                rows.append([(middle + half * v, side * 0.52 * u, 0.05 + 0.10 * u) for v in (-1, 1)])
            s.sheet(rows)
    s.use(plants.petal_skin(tone))
    s.tube([(-0.55, 0, 0), (-0.30, 0, 0.01), (0.02, 0, 0.02), (0.22, 0, 0.02)], [0.024, 0.030, 0.050, 0.062], 8)
    s.ball((0.30, 0, 0.02), 0.075, n=2)
    return s.mesh()


def dragonflies():
    made = [_dragonfly(tone) for tone in P.DRAGONFLIES]
    for k, (x, y, up, turn) in enumerate(DRAGONFLIES):
        kit.stand(made[k % len(made)], on(x, y, up), 0.21, turn, LITTLE)


def fireflies(seed=381):
    """Sparks over the bank; the painter gives each its glow (air.py)."""
    r = np.random.default_rng(seed)
    s = kit.Shape("fireflies", seed).use(kit.hue(P.FIREFLY, glow=2.0, worn=0, vary=0))
    for x in np.arange(-780, 2390, 62):
        a, b = float(x + r.uniform(-26, 26)), float(r.uniform(BACK - 96, BACK - 22))
        s.ball(on(a, b, float(r.uniform(18, 52))), 0.016, n=1)
    kit.stand(s.mesh(), (0, 0, 0), index=FIRE)


def lives():
    flowers()
    dragonflies()
    fireflies()
