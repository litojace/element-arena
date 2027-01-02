"""The near land: crusted ash with the worn road up to the first flight, the
festival's bare poles by it, candles, black glass, bits of the mount."""
import random

import trailkit  # noqa: F401
import kit
import numpy as np
import peaks_ash
from hearth_town import festival, flags, wax
from kinds import THING
from noise import smooth, wave
from peaks.props import obsidian

from .shelves import SHELVES
from .views import PANEL, across

POLES = ((1476, 812, 214), (1752, 812, 214), (2060, 808, 200), (2370, 808, 194))
SAG, HEM = 34, 0.55          # how far a cord hangs; how wide the road's worn edge is
CANDLES = ((2610, 842, 176, 61), (1060, 850, 118, 62), (3050, 856, 214, 63))
GLASS = ((2790, 826, 110, 3), (640, 838, 136, 5))


def road(x, y):
    """How far into the road a point is, 0 to 1: it widens toward us."""
    up = np.clip((SHELVES[0].away - y) / 4.0, 0, 1)
    middle = across(1610, SHELVES[0].away) + 0.26 * up + 0.14 * np.sin(y * 1.1)
    return smooth(0.42 + 0.50 * up + HEM, 0.42 + 0.50 * up, np.abs(x - middle))


def lie(x, y, z):
    """Level up to the mount; behind it the land falls away to the plain."""
    brow = 13.1 + 0.9 * (wave(x[0], 64, 3.1, 3) - 0.5)
    return z - 0.9 * smooth(0.0, 2.6, y - brow[None]) ** 1.5


def spot(unit, row):
    away = PANEL.away_at(row)
    return across(unit, away), away, away / PANEL.focal


def poles():
    spots = []
    for unit, row, tall in POLES:
        x, y, k = spot(unit, row)
        spots.append((x, y, tall * k))
        festival.pole(*spots[-1])
    for a, b in zip(spots, spots[1:]):
        festival.cord(festival.arm(*a, 1), festival.arm(*b, -1), SAG * a[1] / PANEL.focal)


def stand():
    trod = lambda x, y, broad: road(x, y) * (0.75 + 0.5 * broad)
    peaks_ash.ground("mount-ash", 9.0, 16.2, trod, 65, wide=0.70, lie=lie, rest=0.70)
    poles()
    for unit, row, tall, seed in CANDLES:
        x, y, k = spot(unit, row)
        wax.group(x, y, tall * k, seed, crowd=True)
    for unit, row, tall, seed in GLASS:
        x, y, k = spot(unit, row)
        kit.stand(obsidian(seed), (x, y, 0), tall * k / 0.50, 0, THING)
    r, bits = random.Random(66), []
    for lo, hi, n, most in ((803, 812, 34, 20), (824, 890, 34, 22)):
        for _ in range(n):
            unit = r.uniform(420, 3380) if hi < 820 else r.uniform(0, 3600)
            x, y, k = spot(unit, r.uniform(lo, hi))
            if road(np.float64(x), np.float64(y)) < 0.05:
                bits.append((x, y, k * (5 + most * r.random() ** 2)))
    flags.grit(bits, 67)
