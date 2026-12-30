"""The oldest floor under the Coliseum: round, paved ring on ring, with a dry
channel round it, seven note stones and a bare heart; and the nest."""
import math

import numpy as np

import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from paving import flags, round_floor

from . import palette as P
from .notes import HEART, R, RING, TOP, X, Y, on_floor, turn


def slate(n=0):
    return hue((P.SLATE, P.SLATE_DARK, P.SLATE_LIT)[n % 3], second=(P.SLATE_LIT, P.SLATE, P.SLATE)[n % 3], moss=P.MOSS, mossy=0.24, mottle=0.18, grain=15, bump=0.45, worn=0.42, vary=0)


def floor(awake):
    s = Shape("floor-bed")
    s.use(hue(P.JOINT, mottle=0.1, worn=0, vary=0)).lathe([(R + 0.02, -0.12), (R + 0.02, TOP - 0.045), (R - 0.03, TOP - 0.012), (0.001, TOP - 0.012)], 144, (X, Y, 0), smooth=False, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    # its curb: long stones we see the fronts of
    c = Shape("curb", 2)
    for i in range(46):
        a0, a1 = i * math.tau / 46 + 0.006, (i + 1) * math.tau / 46 - 0.006
        arc = [(a0 + (a1 - a0) * k / 4) for k in range(5)]
        up = TOP + c.rnd.uniform(-0.004, 0.012)
        rows = [[(X + r * math.cos(a), Y + r * math.sin(a), z) for a in arc] for r, z in ((R + 0.05, -0.1), (R + 0.05, up - 0.012), (R + 0.036, up), (RING + 0.10, up))]
        c.use(slate(c.rnd.randrange(3))).sheet(rows, smooth=False)
    kit.stand(c.mesh(), (0, 0, 0), index=THING)
    round_floor(X, Y, ((HEART, 1), (1.44, 15), (1.94, 21), (2.46, 27), (RING - 0.10, 33)), lambda n: slate(n), 0.022, TOP)
    marks(awake)


def marks(awake):
    """The heart's own ring, and the seven note stones on the channel."""
    s = Shape("note-stones")
    s.use(slate(2))
    ring = lambda r, z: [(X + r * math.cos(a), Y + r * math.sin(a), z) for a in np.linspace(0, math.tau, 73)]
    s.sheet([ring(HEART - 0.02, TOP + 0.004), ring(HEART - 0.03, TOP + 0.020), ring(HEART - 0.12, TOP + 0.020), ring(HEART - 0.13, TOP + 0.004)], smooth=False)
    for r in (0.30, 0.58):
        s.use(slate(1)).sheet([ring(r, TOP + 0.011), ring(r + 0.012, TOP + 0.017), ring(r + 0.034, TOP + 0.017), ring(r + 0.046, TOP + 0.011)], smooth=False)
    if awake:
        s.use(hue("#8fce92", second="#5f9f8c", glow=0.10, mottle=0.22, worn=0, vary=0)).lathe([(HEART - 0.15, TOP + 0.002), (HEART - 0.16, TOP + 0.008), (0.001, TOP + 0.010)], 60, (X, Y, 0))
    for note in range(7):
        x, y, z = on_floor(turn(note), RING)
        s.use(slate(1)).lathe([(0.225, z - 0.02), (0.225, z + 0.014), (0.205, z + 0.022), (0.001, z + 0.022)], 24, (x, y, 0), smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def nest():
    """Woven twigs, soft inside: nobody has to hide any more."""
    s = Shape("nest", 9)
    r = s.rnd
    straws = [hue(c, second=d, mottle=0.12, grain=30, worn=0.2, vary=0) for c, d in (("#c9a45e", "#8f6d3c"), ("#a9834a", "#6f5230"), ("#dcc07e", "#a98a50"))]
    for i in range(150):
        u = r.random()
        a, long = r.uniform(0, math.tau), r.uniform(0.5, 1.3)
        rad, z = 0.50 + 0.10 * math.sin(math.pi * u) + r.uniform(-0.05, 0.05), 0.03 + 0.24 * u
        pts = [((rad + 0.03 * math.sin(k * 2.1 + i)) * math.cos(a + long * k / 6), (rad + 0.03 * math.sin(k * 2.1 + i)) * math.sin(a + long * k / 6) * 0.86, z + 0.03 * math.sin(k * 1.7 + i)) for k in range(7)]
        s.use(straws[i % 3]).tube(pts, [0.006, 0.013, 0.015, 0.015, 0.015, 0.012, 0.004], 5)
    s.use(straws[1]).lathe([(0.54, 0.0), (0.50, 0.14), (0.30, 0.07), (0.001, 0.05)], 24)
    s.use(hue("#f0dca6", second="#d8b878", mottle=0.16, grain=34, bump=0.7, worn=0)).ball((0, 0, 0.06), 0.36, (1, 0.86, 0.22), 3, 0.2)
    kit.stand(s.mesh(), (X, Y + 1.78, TOP), 1.12, index=THING)


def old(n=0):
    """The way's stones, half gone under moss and earth."""
    return hue((P.SLATE_DARK, "#5f6684", P.SLATE)[n % 3], second="#565273", moss=P.MOSS, mossy=0.5, mottle=0.24, grain=12, bump=0.6, worn=0.3, vary=0)


def paved_way(terrain, x, half, back):
    """The old flags from the stair to the road."""
    r = np.random.default_rng(831)
    keep = lambda px, py: r.random() < (0.98 if py > 0.5 else 0.72) - 0.45 * max(0, abs(px - x) / half - 0.72) / 0.28
    y = lambda px: float(terrain.road_y(px))
    flags(terrain, x - half, x + half, lambda px: -1.05, lambda px: back - y(px), 15, 0.44, [old(i) for i in range(3)], 832, 0.02, 0.022, 0.06, keep)
