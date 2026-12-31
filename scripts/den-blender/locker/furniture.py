"""On the floor at the two sides, clear of the party: the water cooler and the
bench on the right, a ball past it; the cone and the kit bag on the left. The
two lamps, and the mat."""
import math

import ceiling_lamps
import comickit  # noqa: F401
import kit
import numpy as np
import rugs
from kinds import THING
from kit import TAU, Shape
from pictures import places
from outlines import soft_rect
from room import FOCAL, MIDDLE, WALL, across, floor

from . import palette as P
from .shell import CEILING

COOLER_AT = 1508.0
BENCH = (1752.0, 498.0)
BALL, CONE, BAG = (1950.0, 508.0), (140.0, 500.0), (0.0, 506.0)
LAMPS, LAMPS_AWAY, LAMPS_CORD = tuple(places("locker")["lamps"]["at"]), 8.35, 0.52
MAT = places("locker")["mat"]


def cooler():
    s = Shape("cooler", 2)
    s.use(P.plain("#eef2f2", rough=0.45, worn=0.15)).box((0, 0, 0.36), (0.40, 0.36, 0.72), 0.025)
    s.use(P.steel()).box((0, -0.03, 0.735), (0.38, 0.34, 0.035), 0.012)
    s.use(P.frame()).box((0, -0.182, 0.55), (0.28, 0.02, 0.15), 0.008)
    s.box((0, -0.21, 0.465), (0.26, 0.07, 0.016), 0.005)
    for x, colour in ((-0.07, P.SKY), (0.07, P.HOT)):
        s.use(P.plain(colour, rough=0.4)).box((x, -0.205, 0.60), (0.05, 0.04, 0.035), 0.008)
        s.use(P.steel()).tube([(x, -0.215, 0.59), (x, -0.215, 0.545)], 0.012, 10)
    s.use(P.plain("#8fd0e8", second="#7cc3de", rough=0.15, worn=0)).lathe([(0.06, 0.75), (0.07, 0.80), (0.165, 0.86), (0.17, 1.18), (0.15, 1.23), (0.04, 1.25)], 40)
    s.use(P.plain("#c9eaf4", rough=0.2, worn=0))
    for z in (0.95, 1.10):
        s.tube([(0.172 * math.cos(i * TAU / 40), 0.172 * math.sin(i * TAU / 40), z) for i in range(41)], 0.008, 6)
    away = WALL - 0.24
    kit.stand(s.mesh(), (across(COOLER_AT) * away / WALL, away, 0), index=THING)


def bench():
    s = Shape("bench", 3)
    long, high = 1.75, 0.36
    s.use(P.bench())
    for y in (-0.125, 0, 0.125):
        s.box((0, y, high), (long, 0.11, 0.045), 0.012)
    s.use(P.iron())
    for x in (-long / 2 + 0.28, long / 2 - 0.28):
        for y in (-0.13, 0.13):
            s.tube([(x, y, 0.0), (x, y * 0.8, high - 0.03)], 0.020, 10)
        s.box((x, 0, high - 0.035), (0.05, 0.32, 0.03), 0.006)
        s.box((x, 0, 0.09), (0.03, 0.26, 0.03), 0.006)
    top = high + 0.024
    for k, (colour, deep, wide) in enumerate((("#f7f3e8", 0.24, 0.42), (P.GOLD, 0.21, 0.36))):
        for fold in (0, 1):  # each folded once: two soft layers
            s.use(P.cloth(colour)).slab(soft_rect(wide, 0.032, -0.45, top + 0.017 + 0.068 * k + 0.033 * fold, 0.015), -deep / 2, deep / 2)
    s.use(P.plain(P.SKY, rough=0.25)).lathe([(0.045, 0), (0.048, 0.02), (0.048, 0.15), (0.032, 0.18)], 28, at=(0.52, 0.02, top))
    s.use(P.plain(P.HOT, rough=0.5)).lathe([(0.034, 0.18), (0.034, 0.215)], 24, at=(0.52, 0.02, top))
    x, y = floor(*BENCH)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def ball():
    s = Shape("ball", 4)
    r = 0.155
    # So far to the side the wide view draws a ball out into an egg: it is
    # made as much slimmer, so that it shows round.
    slim = 1 / math.hypot(1, (BALL[0] - MIDDLE) / FOCAL)
    s.use(P.plain(P.PAPER, rough=0.6, worn=0.15)).ball((0, 0, r), r, (slim, slim, 1), n=5)
    s.use(P.plain("#56585f", worn=0))
    for tilt in (0.5, 1.6, 2.6):
        c, n = math.cos(tilt), math.sin(tilt)
        s.tube([(slim * r * 1.005 * math.cos(a), slim * r * 1.005 * math.sin(a) * c, r + r * 1.005 * math.sin(a) * n) for a in np.linspace(0, TAU, 60)], 0.0045, 6)
    x, y = floor(*BALL)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def cone():
    s = Shape("cone", 5)
    orange = P.plain("#ee7a35", second="#dd6a2a", rough=0.6, worn=0.2)
    s.use(orange).box((0, 0, 0.014), (0.30, 0.30, 0.028), 0.012)
    r = lambda z: 0.105 - 0.27 * (z - 0.028)
    s.lathe([(r(0.028), 0.028), (r(0.36), 0.36)], 40)
    s.use(P.plain("#fbf6ea", worn=0.1)).lathe([(r(z) + 0.003, z) for z in (0.15, 0.24)], 40, close=False)
    x, y = floor(*CONE)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def bag():
    """A soft round kit bag, its handles up, a towel out of its end."""
    s = Shape("bag", 6)
    half, high, deep = 0.40, 0.165, 0.175
    # A drum lying down, its ends full: how round it is at each share of its length.
    full = lambda u: (1 - abs(u) ** 5) ** 0.4
    ring = lambda u, out=0.0: [(half * u, (deep * full(u) + out) * math.cos(a), high + (high * full(u) + out) * math.sin(a)) for a in np.linspace(0, TAU, 41)]
    s.use(P.cloth("#48647a", "#3d566b")).sheet([ring(u) for u in np.sin(np.linspace(-math.pi / 2, math.pi / 2, 40)) * 0.9999])
    s.use(P.cloth(P.GOLD))
    for x in (-0.16, 0.16):
        s.tube([p for p in ring(x / half, 0.004) if p[2] > 0.02], 0.015, 8)
    for x in (-half, half):  # a button closes each end
        s.ball((x, 0, high), 0.024, (0.45, 1, 1), 3)
    for y in (-0.045, 0.045):
        s.tube([(-0.16 + 0.32 * t, y, 0.32 + 0.14 * math.sin(math.pi * t) ** 0.8) for t in np.linspace(0, 1, 18)], 0.014, 8)
    s.use(P.steel()).tube([(half * u, 0, high + high * full(u) + 0.002) for u in np.linspace(-0.85, 0.85, 20)], 0.006, 6)
    x, y = floor(*BAG)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def lamps():
    ceiling_lamps.hanging_lamps(LAMPS, LAMPS_AWAY, CEILING, P.plain("#48647a", second="#405a6f", rough=0.35, worn=0.1), cord=LAMPS_CORD)


def mat():
    rugs.rubber(MAT, P.plain("#4d6073", second="#465869", rough=0.9), P.plain("#5b6f82", rough=0.9), P.gold())


def build():
    for thing in (cooler, bench, ball, cone, bag, lamps, mat):
        thing()
