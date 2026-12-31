"""The treasure chest, wide open, and what is in it: Shadopus sits behind the
gold and before the lid."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from measure import DEEP, Place

from . import paints

AT = (215, 16)
HALF, HIGH, LONG = 45, 30, 17   # half its width, its walls, how deep it is
TALL = LONG * DEEP              # its lid: as tall, thrown open, as the chest is deep


def stood(s, index=THING):
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def chest():
    s = Place(*AT).shape("chest", 131)
    for i in range(3):
        z = HIGH * (i + 0.5) / 3
        s.use(paints.wood(i % 2)).box((0, 1.5, z), (HALF * 2 - 1, 3, HIGH / 3 - 0.5), 0.6)
        for x in (-1, 1):
            s.box((x * (HALF - 2), LONG / 2, z), (3, LONG - 1, HIGH / 3 - 0.5), 0.6)
        s.box((0, LONG - 1.5, z), (HALF * 2 - 1, 3, HIGH / 3 - 0.5), 0.6)
    s.use(paints.gold())
    for x in (-30, 30):
        s.box((x, 0.2, HIGH / 2), (8, 1.6, HIGH + 0.4), 0.5)
    for z, tall in ((HIGH - 1.6, 5.4), (1.8, 3.8)):
        s.box((0, 0.6, z), (HALF * 2 + 2.4, 2.8, tall), 0.7)
        for x in (-1, 1):
            s.box((x * (HALF - 0.6), LONG / 2, z), (3.0, LONG + 1.4, tall), 0.7)
    s.box((0, LONG - 0.6, HIGH - 1.6), (HALF * 2 + 2.4, 2.4, 5.4), 0.7)
    for x in (-30, 30):
        for z in (8.5, 18.5):
            s.ball((x, -0.8, z), 1.6, (1, 0.5, 1), 2)
    lock(s)
    stood(s)
    gold_heap()


def lock(s):
    outline = [(-8, 14), (8, 14), (8, 26), (6, 29), (-6, 29), (-8, 26)]
    s.use(paints.gold()).slab([(x, z) for x, z in outline][::-1], -1.7, 0.4)
    s.use(paints.ink()).ball((0, -1.7, 22.6), 2.1, (1, 0.2, 1), 2)
    s.box((0, -1.75, 19.4), (1.7, 0.5, 5), 0.2)


def mound(x, y):
    """How high the gold lies over the rim."""
    u, v = x / (HALF - 4), (y - LONG / 2) / (LONG / 2 - 2)
    return HIGH - 1 + 9.5 * max(0.0, 1 - 0.75 * u * u - 0.5 * v * v)


def gold_heap():
    """Coins on coins, two gems and a string of pearls, over its brim."""
    p = Place(*AT)
    r = np.random.default_rng(41)
    base = p.shape("heap", 42)
    xs, ys = np.linspace(4 - HALF, HALF - 4, 25), np.linspace(2, LONG - 2, 13)
    base.use(paints.coin()).sheet([[(x, y, mound(x, y) - 1.6) for x in xs] for y in ys])
    stood(base)
    for i in range(150):
        x, y = r.uniform(5 - HALF, HALF - 5), r.uniform(2.6, LONG - 3)
        tilt = (r.normal(0.62, 0.25), r.normal(0, 0.28), 0)
        coin(p.spot(x, y, mound(x, y) + r.uniform(-0.8, 0.9)), p.unit, tilt, i)
    for x, col, turn in ((-29, "#f2628e", 0.2), (28, "#5aa8ee", -0.25)):
        gem(p, x, 4, col, turn)
    pearls(p)


def coin(at, unit, tilt, i):
    s = Shape(f"coin-{i}", 43)
    s.move(at, tilt, unit)
    s.use(paints.coin()).lathe([(4.3, -0.55), (4.6, -0.25), (4.6, 0.25), (4.3, 0.6), (3.5, 0.6), (3.3, 0.3)], 24)
    stood(s)


def gem(p, x, y, col, turn):
    """Cut flat on top, pointed below, bedded in the gold."""
    s = Shape("gem", 44)
    s.move(p.spot(x, y, mound(x, y) + 5.2), (0.5, turn, 0.3), p.unit * 1.15)
    s.use(paints.jewel(col))
    ring = lambda k, z: [(k * math.cos(a), k * math.sin(a), z) for a in (math.tau * i / 8 for i in range(9))]
    s.sheet([ring(0.05, -5.6), ring(5.6, 0.4), ring(3.6, 2.8), ring(0.05, 2.8)], smooth=False)
    stood(s)


def pearls(p):
    s = p.shape("pearls", 45, 1.0)
    s.use(paints.fabric("CREAM"))
    for t in np.linspace(0, 1, 11):
        x, y = 4 + 19 * t, 3.0 - 1.6 * math.sin(math.pi * t)
        s.ball((x, y * 2.4, mound(x, y) + 1.9 - 2.2 * math.sin(math.pi * t)), 1.75, n=3)
    stood(s)


# ------------------------------------------------------------------- its lid
LEAN = 0.16  # how far past upright it is thrown


def lid():
    """A barrel lid thrown back on its hinges: gold round its edge, a padded
    plum lining. Its own shape is round, so it is built as deep as it is."""
    p = Place(*AT)
    x0, y0, z0 = p.spot(0, LONG + 1, HIGH + 1.0)
    s = Shape("lid", 132)
    s.move((x0, y0, z0), (-LEAN, 0, 0), p.unit)
    w, long, bulge = HALF + 1, TALL, 15.0
    arch = lambda a, k: (long / 2 - (long / 2 - k) * math.cos(a), (bulge - k) * math.sin(a))  # up, and away from us
    turns = np.linspace(0, math.pi, 25)
    s.use(paints.wood(0))
    s.sheet([[(x, arch(a, 0)[1], arch(a, 0)[0]) for x in (w, -w)] for a in turns], smooth=True)
    for x in (-1, 1):       # its two ends
        rows = [[(x * w, arch(a, 0)[1], arch(a, 0)[0]) for a in turns], [(x * w, 0, arch(a, 0)[0]) for a in turns]]
        s.use(paints.wood(1)).sheet(rows if x > 0 else rows[::-1], smooth=False)
    lining(s, w - 4, arch)
    s.use(paints.gold())
    for z, tall in ((2.2, 4.6), (long - 2.2, 4.6)):
        s.box((0, -0.4, z), (w * 2 + 2, 2.8, tall), 0.8)
    for x in (-1, 1):
        s.box((x * (w - 1.8), -0.4, long / 2), (4.6, 2.8, long), 0.8)
        for z in (2.2, long - 2.2):
            s.ball((x * (w - 1.8), -2.0, z), 1.5, (1, 0.6, 1), 2)
    stood(s)
    hinges(p)


def lining(s, w, arch):
    """Quilted: plump between its buttons."""
    puff = lambda x, a: 1.6 * abs(math.sin(math.pi * (x / w) * 2.5)) ** 0.5 * abs(math.sin(a * 3)) ** 0.5
    s.use(paints.fabric("PLUM")).sheet([[(x, arch(a, 3)[1] - puff(x, a), arch(a, 3)[0]) for x in np.linspace(-w, w, 61)] for a in np.linspace(0, math.pi, 49)])
    s.use(paints.gold())
    for i in range(1, 5):
        for j in (1, 2):
            a = math.pi * j / 3
            up, away = arch(a, 3)
            s.ball((-w + 2 * w * i / 5, away - 0.4, up), 1.2, (1, 0.7, 1), 2)


def hinges(p):
    s = p.shape("hinges", 134)
    s.use(paints.gold())
    for x in (-30, 30):
        s.tube([(x - 5, LONG + 0.6, HIGH + 1), (x + 5, LONG + 0.6, HIGH + 1)], 2.0, 12)
    stood(s)


PARTS = {"chest": chest, "chest-lid": lid}
