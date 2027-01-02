"""Over the last row of seats: what stands of the arches that once ran all
round, cypresses behind them, and the flock that sleeps on the seats. In the
middle, where a caption runs, only low stumps."""
import math

import trailkit  # noqa: F401
import kit
import nature
import numpy as np
from kinds import GRASS, THING

from . import ring
from .plan import DEEP, ROWS, bend, seat
from raid_coliseum.palette import CYPRESS, FACE, WOOD_DARK, WOOL, WOOL_SHADE

BAY, LEG, HIGH = 1.16, 0.19, 1.05       # an arch: how wide, half a pier, how high
ARCHES = (-10.96, -9.8, -8.64, -7.48, 6.5, 7.66, 8.82, 9.98)
STUMPS = ((-6.5, 0.62), (-5.6, 0.24), (-4.4, 0.20), (-2.6, 0.14), (2.9, 0.18), (4.6, 0.12), (5.5, 0.50))
# Who sleeps where: across, on which row, how large.
FLOCK = ((-8.9, 0, 1.0), (-5.2, 1, 1.1), (-4.5, 1, 0.95), (-2.0, 0, 1.0), (2.9, 2, 0.95), (3.6, 1, 1.1), (6.9, 0, 1.05), (9.0, 1, 1.0))


def arches():
    s = kit.Shape("arches", 17)
    back, foot = seat(ROWS - 1)
    for x in ARCHES:
        y, half, way = bend(x) + back + DEEP - 0.10, BAY / 2 + 0.006, BAY / 2 - LEG
        spring = foot + 0.42
        arc = [(x - way * math.cos(math.pi * k / 14), spring + way * math.sin(math.pi * k / 14)) for k in range(15)]
        line = [(x - half, foot - 0.1), (x - way, foot - 0.1), *arc, (x + way, foot - 0.1), (x + half, foot - 0.1), (x + half, foot + HIGH), (x - half, foot + HIGH)]
        s.use(blocky()).slab(line, y, y + 0.36)
        s.use(ring.tread(1)).box((x, y + 0.17, foot + HIGH + 0.05), (BAY + 0.02, 0.48, 0.11), 0.025)
    for x, tall in STUMPS:
        y = bend(x) + back + DEEP - 0.10
        s.use(blocky()).slab([(x - LEG, foot - 0.1), (x + LEG, foot - 0.1), (x + LEG, foot + tall * 0.7), (x + 0.04, foot + tall * 0.8), (x - 0.02, foot + tall), (x - LEG, foot + tall * 0.94)], y, y + 0.34)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def blocky():
    return kit.painted("ring-arch", ring.R.LIME_PLAIN, second=ring.R.LIME_DARK, blocks=(0.34, 0.17, ring.R.CARVED, 0), mottle=0.14, grain=14, worn=0.5, vary=0)


def cypress(seed):
    """A tall narrow evergreen, as on the court, close enough to see its sprays."""

    s = kit.Shape("ring-cypress", seed)
    s.use(kit.painted("ring-bark", WOOD_DARK)).tube([(0, 0, -0.05), (0, 0, 0.3)], 0.06, 7)
    leaf = nature.leaves(CYPRESS)
    for k in range(8):
        t = k / 7
        nature.leafy(s, (0.03 * math.sin(k * 2.1), 0.02, 0.26 + 1.10 * t), 0.22 * (1 - 0.74 * t) * (0.88 + 0.12 * math.sin(k * 1.7)), leaf, (1, 1, 1.35), 90, (0.045, 0.07))
    return s.mesh()


def cypresses():
    made = [cypress(k) for k in (1, 2)]
    for k, (x, y, z, size) in enumerate(((-12.2, 24, 0.4, 3.0), (-9.9, 25, 0.2, 2.7), (-7.6, 23, 0.2, 2.3), (7.0, 24, 0.2, 2.5), (9.2, 25, 0.3, 2.9), (12.4, 23, 0.4, 2.8))):
        kit.stand(made[k % 2], (x, y, z), size, k * 1.3, GRASS)


def sheep(seed):
    """One of Cragmuff's flock, asleep on its knees: a fleece of curls, shut eyes."""
    s = kit.Shape("ring-sheep", seed)
    wool = kit.painted("ring-wool", WOOL, second=WOOL_SHADE, grain=8, bump=0.3, worn=0.2, vary=0.03)
    s.use(wool).ball((0, 0, 0.16), 0.19, (1.25, 0.95, 0.85), 3, 0.04)
    for k in range(46):
        a, up = k * 2.39996, 1 - 1.15 * (k + 0.5) / 46
        flat = math.sqrt(max(0.0, 1 - up * up))
        s.ball((0.225 * flat * math.cos(a), 0.170 * flat * math.sin(a), 0.16 + 0.155 * up), 0.060, n=2, rough=0.04)
    s.use(kit.painted("ring-face", FACE, vary=0.05, worn=0.1)).ball((-0.225, -0.130, 0.190), 0.088, (0.92, 1, 1.05), 3)
    for side in (-1, 1):
        s.ball((-0.225 + side * 0.100, -0.115, 0.215), 0.040, (1.4, 0.6, 0.6), 2)
    s.use(wool).ball((-0.220, -0.105, 0.265), 0.062, (1.15, 0.9, 0.7), 2, 0.06)
    s.use(kit.painted("ring-lash", "#2c1f1c", worn=0, mottle=0))
    for side in (-1, 1):
        s.tube([(-0.225 + side * 0.036 + 0.018 * k, -0.216 + 0.006 * abs(k), 0.196 + 0.008 * k * k) for k in np.linspace(-1, 1, 5)], 0.006, 5)
    return s.mesh()


def flock():
    made = [sheep(k) for k in (1, 2, 3)]
    for k, (x, row, size) in enumerate(FLOCK):
        back, top = seat(row)
        kit.stand(made[k % 3], (x, bend(x) + back + DEEP * 0.42, top - 0.01), size, 0.25 * (k % 3 - 1), THING, k % 2 == 1)


def beyond():
    arches()
    cypresses()
    flock()
