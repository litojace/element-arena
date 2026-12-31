"""The lane's trodden earth: moss at its sides, grass at the hedges' feet,
leaves that fell."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from gardens_wide.planting import MAZE_GREEN
from kinds import LITTLE
from kit import Shape, hue

import world_noise as wn

from .hedges import HALF, TURN

NEAR = 3.0  # nearer than this the picture ends


def earth():
    ys, xs = np.geomspace(2.8, TURN + 0.2, 150), np.linspace(-HALF - 0.1, HALF + 0.1, 70)
    gx, gy = np.meshgrid(xs, ys)
    z = 0.035 * (wn.at(gx, gy, 0.28, 21, 4) - 0.5) + 0.006 * (wn.at(gx, gy, 0.05, 22, 3) - 0.5) + 0.05 * np.clip(np.abs(gx) / HALF - 0.6, 0, 1)
    s = Shape("lane-earth").use(hue("#8f7c74", second="#7f9468", mottle=0.55, grain=9, bump=0.6, worn=0, vary=0))
    s.sheet([[(float(a), float(b), float(c)) for a, b, c in zip(*row)] for row in zip(gx, gy, z)])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def litter():
    r = np.random.default_rng(23)
    s = Shape("lane-litter", 4)
    blades = [hue(c, worn=0, mottle=0.1) for c in (P.GRASS, P.GRASS_LIT, P.MOSS)]
    for _ in range(420):  # tufts along the hedges' feet
        y = float(NEAR + (TURN - NEAR) * r.uniform() ** 1.7)
        x = float(r.choice((-1, 1)) * HALF * r.uniform(0.66, 0.98))
        s.use(blades[int(r.integers(3))])
        for _ in range(6):
            a, tall = r.uniform(-0.45, 0.45), r.uniform(0.04, 0.10)
            s.tube([(x + a * 0.02, y, 0.0), (x + a * tall * 0.5, y, tall * 0.6), (x + a * tall * 1.3, y - 0.01, tall)], [0.005, 0.004, 0.0008], 4)
    fallen = [hue(c, worn=0, mottle=0.1) for c in (*MAZE_GREEN, "#b0a45a")]
    for _ in range(170):
        y, x = float(NEAR + (TURN - NEAR) * r.uniform() ** 1.7), float(r.uniform(-0.8, 0.8) * HALF)
        a, q = r.uniform(0, 6.3), r.uniform(0.020, 0.036)
        c, k = np.cos(a), np.sin(a)
        s.use(fallen[int(r.integers(4))])
        s.add([(x + q * c, y + q * k, 0.040), (x - q * 0.35 * k, y + q * 0.35 * c, 0.030), (x - q * c, y - q * k, 0.036), (x + q * 0.35 * k, y - q * 0.35 * c, 0.030)], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def stand():
    earth()
    litter()
