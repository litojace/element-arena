"""The mast up to the balloon and what it carries: rungs, the arm with the
lantern, the crow's nest, and the hammock between it and a post."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from lantern_yard.lamps import glow as shine
from measure import DEEP, ROUND, Place
from ropes import wound

from . import paints

MAST, FOOT = 240, 92          # where the mast stands
POST = 350                    # and the hammock's post
RIM, BED = 232, 210           # the nest's rim and its floor
LEFT, RIGHT = (246, 172), (347, 170)   # what the hammock is tied to
LIPS = (258, 153), (336, 152)          # where its cloth begins and ends


def up(z):
    """Deck units over the mast's foot."""
    return z - FOOT


def stood(s, index=THING):
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def mast():
    p = Place(MAST, FOOT)
    s = p.shape("mast", 7, ROUND)
    s.use(paints.wood(0)).lathe([(7.2, 0), (7.2, 5), (5.4, 9), (5.2, 160), (4.8, 660)], 28)
    s.use(paints.gold()).lathe([(6.0, 8), (7.6, 9.5), (7.6, 13.5), (6.0, 15)], 28, close=False)
    for z in range(20, up(BED) - 12, 13):       # rungs up to the nest
        s.use(paints.wood(1)).tube([(-11, -1.0, z), (11, -1.0, z)], 1.35, 10)
        s.use(paints.gold())
        for x in (-11, 11):
            s.ball((x, -1.0, z), 1.8, n=3)
    arm = up(196)
    s.use(paints.wood(1)).tube([(0, -3, arm), (-47, -3, arm)], [2.2, 1.7], 12)
    s.tube([(-4, -3, arm - 17), (-21, -3, arm - 1)], 1.3, 10)
    s.use(paints.gold())
    s.tube([(-46, -3, arm), (-49, -3, arm)], 2.3, 12)
    s.tube([(-42, -3, arm - 1.5), (-42, -3, arm - 4), (-40.4, -3, arm - 5), (-42, -3, arm - 6)], 0.6, 6)
    nest_beams(s)
    stood(s)
    t = p.shape("mast-ropes", 8, ROUND).use(paints.rope())
    for z in (up(170), up(121)):
        wound(t, 0, 0, [z + k * 2.5 for k in range(4)], 5.2, 1.35)
    ring_at(t, 5.2, up(LEFT[1]))
    stood(t)


def ring_at(s, x, z):
    """A gold ring the hammock's cords run through."""
    s.use(paints.gold()).tube([(x + 1.6 + 2.0 * math.cos(a), -4.5, z + 2.2 * math.sin(a)) for a in np.linspace(0, math.tau, 21)], 0.75, 8)


def nest_beams(s):
    """Four struts from the mast to the nest's floor, on a collar."""
    s.use(paints.wood(1))
    for a in (0.5, 2.64, 3.9, 5.5):
        c, d = math.cos(a), math.sin(a)
        s.tube([(4 * c, 4 * d, up(BED) - 18), (21 * c, 21 * d, up(BED) + 1)], 1.9, 10)
    s.use(paints.gold()).lathe([(5.0, up(BED) - 21), (6.6, up(BED) - 20), (6.6, up(BED) - 16), (5.0, up(BED) - 15)], 24, close=False)


def post():
    """What the hammock's far end is tied to."""
    p = Place(POST, 90)
    s = p.shape("post", 64, ROUND)
    s.use(paints.wood(0)).lathe([(5.6, 0), (5.6, 4), (4.2, 7), (4.0, 88), (4.6, 89)], 24)
    s.use(paints.gold()).lathe([(4.6, 6), (5.9, 7), (5.9, 10), (4.6, 11)], 24, close=False)
    s.lathe([(4.0, 87), (5.4, 88), (4.0, 90)], 24, close=False)
    s.ball((0, 0, 93), 4.8, n=4)
    ring_at(s, RIGHT[0] - POST - 4.6, RIGHT[1] - 90)
    s.use(paints.rope())
    wound(s, 0, 0, [RIGHT[1] - 90 - 3 + k * 2.4 for k in range(4)], 4.1, 1.25)
    stood(s)


# ------------------------------------------------------------ the crow's nest
def tub(z):
    """The nest's half width at a height over the mast's foot."""
    t = (z - up(BED)) / (RIM - BED)
    return 23.5 + 9.5 * t ** 0.75


def nest():
    p = Place(MAST, FOOT)
    s = p.shape("nest", 11, ROUND)
    n, heights = 22, np.linspace(up(BED), up(RIM), 9)
    for i in range(n):
        a0, a1 = (i + 0.03) * math.tau / n, (i + 0.97) * math.tau / n
        for out in (0.0, -1.6):
            grid = [[((tub(z) + out) * math.cos(a), (tub(z) + out) * math.sin(a), z) for a in np.linspace(a0, a1, 4)] for z in heights]
            s.use(paints.wood(i % 2)).sheet(grid if out == 0 else grid[::-1])
    s.use(paints.wood(0)).lathe([(0.1, up(BED) - 2.2), (23, up(BED) - 2.2), (24.6, up(BED) - 0.8), (24.6, up(BED) + 1.2), (0.1, up(BED) + 1.2)], 44, close=False)
    s.use(paints.gold())
    for z in (up(BED) + 5, up(RIM) - 9):
        s.lathe([(tub(z - 1.5) + 0.1, z - 1.7), (tub(z - 1.5) + 1.1, z - 1.5), (tub(z + 1.5) + 1.1, z + 1.5), (tub(z + 1.5) + 0.1, z + 1.7)], 60, close=False)
    stood(s)
    pad = p.shape("nest-pad", 12, ROUND)     # its padded rim, laced on
    circle = lambda r, z: [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, math.tau, 81)]
    pad.use(paints.fabric("ROSE")).tube(circle(33, up(RIM) + 1.5), 3.6, 14, about=(0, 0, 1))
    pad.use(paints.rope())
    for i in range(16):
        a = (i + 0.5) * math.tau / 16
        c, d = math.cos(a), math.sin(a)
        pad.tube([((33 + 4.0 * math.cos(t)) * c, (33 + 4.0 * math.cos(t)) * d, up(RIM) + 1.5 + 4.0 * math.sin(t)) for t in np.linspace(0, math.tau, 17)], 0.75, 6)
    stood(pad)


# ----------------------------------------------------------------- the hammock
STRIPES = (("BUTTER", 0.0, 0.16), ("ROSE", 0.16, 0.36), ("CREAM", 0.36, 0.54), ("SKY", 0.54, 0.74), ("CREAM", 0.74, 0.88), ("BUTTER", 0.88, 1.0))
NEAR_SAG, FAR_SAG, BELLY = 9, -6, 35


def cloth_at(t, v):
    """The hammock's cloth in deck units: t along it, v from its near edge
    (-1) through its lowest line (0) to its far edge (1)."""
    (x0, a), (x1, b) = LIPS
    arc = 4 * t * (1 - t)
    edge = a + (b - a) * t - (NEAR_SAG if v < 0 else FAR_SAG) * arc
    low = a + (b - a) * t - BELLY * arc
    wide = 13 * arc ** 0.55
    return x0 + (x1 - x0) * t - MAST, v * wide, up(low + (edge - low) * abs(v) ** 2.1)


def half(way):
    """The near half of the cloth (-1), or the far one (1), with its cords."""
    p = Place(MAST, FOOT)
    s = p.shape("hammock", 21 + way)
    ts = np.linspace(0, 1, 41)
    for name, v0, v1 in STRIPES:
        s.use(paints.fabric(name)).sheet([[cloth_at(t, way * v) for t in ts] for v in np.linspace(v0, v1, 6)][::way])
    s.use(paints.rope()).tube([cloth_at(t, way) for t in ts], 1.15, 8)
    for end, t in ((LEFT, 0.0), (RIGHT, 1.0)):
        ex, ez = end[0] - MAST + (1.6 if t == 0 else -1.6), up(end[1])
        for v in (0.35, 1.0) if way < 0 else (1.0,):
            x, y, z = cloth_at(0.035 if t == 0 else 0.965, way * v)
            s.tube([(ex, -1.8, ez), (x, y, z)], 0.62, 6)
    stood(s)


def hammock():
    half(-1)


def hammock_back():
    half(1)
    from heights.pillows import pillow
    from kit import Shape
    p = Place(MAST, FOOT)
    s = Shape("pillow", 22)
    k = p.unit
    x, y, z = p.spot(320 - MAST, 3, up(154))
    pillow(s, (x, y, z), 34 * k, 26 * k, 15 * k, paints.P.CREAM, (0.9, 0.75, 0))
    stood(s)


def lantern():
    """It hangs from the arm's hook, and sways about it."""
    p = Place(MAST, FOOT)
    s, x, top = p.shape("lantern", 31, 1.0), -42, up(196) - 5.0
    s.move(p.spot(x, -3 * ROUND / 1.0, 0, 1.0), scale=(p.unit,) * 3)
    s.use(paints.gold()).tube([(1.5 * math.cos(a), 0, top - 1.0 + 1.7 * math.sin(a)) for a in np.linspace(0, math.tau, 17)], 0.55, 6)
    s.lathe([(0.7, top - 7), (0.8, top - 2.2)], 10)
    s.lathe([(8.6, top - 14.5), (9.2, top - 13.6), (7.0, top - 10.2), (3.0, top - 7.6), (1.2, top - 6.6)], 32)
    s.lathe([(8.4, top - 37.4), (9.0, top - 36.6), (9.0, top - 34.4), (7.4, top - 33.4)], 32)
    s.ball((0, 0, top - 38.6), 1.7, n=3)
    for i in range(6):
        a = math.tau * (i + 0.25) / 6
        s.tube([(7.6 * math.cos(a), 7.6 * math.sin(a), z) for z in (top - 34, top - 14)], 0.62, 6)
    s.use(paints.glow(paints.P.GLOW, 1.5)).lathe([(5.8, top - 33.6), (6.8, top - 27), (6.8, top - 20), (5.8, top - 14)], 28)
    stood(s)


def shine_lantern():
    p = Place(MAST, FOOT)
    shine(p.spot(-42, -9, up(171)), 3.0, "#ffc070", 0.05)


PARTS = {"nest": nest, "hammock-back": hammock_back, "hammock": hammock, "lantern": lantern}
ABOARD = (mast, post, shine_lantern)
