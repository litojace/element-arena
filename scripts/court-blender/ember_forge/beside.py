"""What the baker left on the oak boards to both sides of the marble: to the
left eggs, flour, milk and a wooden spoon, to the right cookies cooling, a
rolling pin and a jar of sweets on its side."""
import math
import random

import courtkit  # noqa: F401
from kit import TAU

from game_view import GROUND_Y

from . import palette as P
from .built import Built
from .pantry import jar

CRUST, CHIP, SHELL = "#dca360", "#6a402f", "#f3dcc4"


def turned(x, y, angle):
    """Spots of a thing that lies on the board: `along` it and `aside` (px)."""
    c, s = math.cos(angle), math.sin(angle)
    return lambda along, aside=0.0: (x + along * c - aside * s, y + (along * s + aside * c) * GROUND_Y)


def cookie(s, x, y, up, r, seed):
    q = random.Random(seed)
    s.use(P.plain(CRUST, second="#c98a48", mottle=0.12)).round(x, y, [(r * 0.9, up), (r, up + 2.4), (r * 0.93, up + 5.4), (r * 0.6, up + 7.2), (0.1, up + 7.6)], 36)
    s.use(P.glaze(CHIP))
    for k in range(9):
        t, out = TAU * k / 9 * 2.4 + q.uniform(-0.3, 0.3), r * 0.78 * math.sqrt((k + 0.4) / 9)
        s.orb(x + out * math.cos(t), y + out * math.sin(t) * GROUND_Y, up + 7.4 - 2.4 * (out / r) ** 2, r * q.uniform(0.10, 0.15), (1, 1, 0.75), 2)


def rack(x, y, across, down):
    """A wire rack on four feet, two rows of cookies cooling on it."""
    s, up = Built("rack"), 13
    s.use(P.steel())
    x0, x1, y0, y1 = x - across / 2, x + across / 2, y - down / 2, y + down / 2
    s.rod([(x0, y0, up), (x1, y0, up), (x1, y1, up), (x0, y1, up), (x0, y0, up)], 1.9, 8)
    for k in range(1, 16):
        a = x0 + (x1 - x0) * k / 16
        s.rod([(a, y0, up), (a, y1, up)], 0.9, 6)
    s.rod([(x0, y, up - 1.6), (x1, y, up - 1.6)], 1.4, 6)
    for a in (x0 + 8, x1 - 8):
        for b in (y0, y1):
            s.rod([(a, b, up), (a, b, 0.5)], 1.7, 7)
    s.done()
    s = Built("cooling")
    for j in range(2):
        for i in range(4):
            if (i, j) != (3, 1):
                cookie(s, x0 + across * (i + 0.5) / 4, y0 + down * (j + 0.5) / 2, up + 1.6, 25, 4 * j + i)
    cookie(s, x1 + 34, y1 - 2, 0, 25, 9)
    s.done()


def rolling_pin(x, y, angle):
    s, spot, r = Built("pin"), turned(x, y, angle), 15
    s.use(P.birch()).rod([(*spot(a), r) for a in (-92, -90, 90, 92)], [r - 2, r, r, r - 2], 28)
    s.use(P.glaze("#ef8fab"))
    for way in (-1, 1):
        s.rod([(*spot(way * a), r) for a in (91, 97, 104, 126, 134, 137)], [5, 5, 7.6, 7.0, 6.0, 2.5], 18)
    s.done()


def spilled(x, y):
    """The jar of sweets, tipped over, what was in it rolled toward the court."""
    s, r = Built("spilled"), 34
    spot = turned(x, y, 0.16)
    s.use(P.glaze("#dcebe8")).rod([(*spot(a), r) for a in (64, 62, 58, 0, -18, -26, -32)], [r - 8, r - 3, r, r, r - 3, r - 9, r - 9], 32)
    s.rod([(*spot(a), r) for a in (-31, -33, -36, -38)], [r - 9, r - 5, r - 5, r - 9], 32)
    s.use(P.plain("#8fb0a8", worn=0)).rod([(*spot(a), r) for a in (-37.6, -38.6)], [r - 9.5, r - 9.5], 30)
    s.use(P.plain("#f29ab4")).round(x - 74, y + 46, [(33, 0), (34, 3), (34, 11), (31, 14), (0.1, 14.5)], 36)
    q = random.Random(12)
    laid = []
    while len(laid) < 26:
        reach, t, size = q.uniform(46, 128), q.uniform(-0.75, 0.55), q.uniform(6.5, 8.5)
        a, b = x - reach * math.cos(t), y + reach * math.sin(t) * GROUND_Y
        near_lid = math.hypot(a - x + 74, (b - y - 46) / GROUND_Y) < 46
        if a < 1626 or near_lid or any(math.hypot(a - c, (b - d) / GROUND_Y) < size + e + 1 for c, d, e in laid):
            continue
        laid.append((a, b, size))
        s.use(P.glaze(P.SPRINKLES[len(laid) % len(P.SPRINKLES)])).orb(a, b, size * 0.8, size, (1, 1, 0.8), 3)
    # And those still inside, seen in its mouth.
    for k in range(9):
        s.use(P.glaze(P.SPRINKLES[k % len(P.SPRINKLES)])).orb(*spot(-37, -15 + 10 * (k % 4)), 15 + 9 * (k // 4), 7.4, (0.8, 1, 0.9), 2)
    s.done()


def eggs(x, y):
    """A carton for six; one egg is out, its two shells beside it."""
    s = Built("carton")
    s.use(P.plain("#b9c7c9", second="#a5b5b8", mottle=0.1)).block(x - 72, x + 72, y - 30, y + 30, 0, 15, 0.05)
    for j in range(2):
        for i in range(3):
            a, b = x + (i - 1) * 46, y + (j - 0.5) * 30
            s.use(P.plain("#a7b6b9")).round(a, b, [(21, 13), (21.5, 18), (18, 18), (15, 12)], 28)
            if (i, j) != (2, 1):
                s.use(P.china((SHELL, "#f7ebdd")[(i + j) % 2])).orb(a, b, 25, 17, (1, 1, 1.28), 4)
    s.done()
    s = Built("shells")
    for a, b, tilt in ((x + 52, y + 74, 0.5), (x + 12, y + 92, 2.4)):
        # A bowl of shell, its rim broken in points.
        rim = [TAU * k / 44 + tilt for k in range(44)]
        jag = [(0, 3.4, 5.2, 1.6, 2.6, 6.0, 2.2)[k % 7] for k in range(44)]
        cut = lambda r, up, edge: [(a + r * math.cos(t), b + r * math.sin(t) * GROUND_Y, up + edge * j) for t, j in zip(rim, jag)]
        s.use(P.china(SHELL)).loft([cut(4, 0, 0), cut(13, 4, 0), cut(17.5, 12, 0), cut(18, 17, 1), cut(16.8, 17, 1), cut(15.5, 11, 0), cut(8, 5, 0), cut(1, 4, 0)])
    s.done()


def milk(x, y):
    s = Built("milk")
    s.use(P.china("#fbf7ef")).round(x, y, [(25, 0), (28, 3), (28, 58), (22, 74), (13, 86), (13, 98), (16, 100), (16, 104)], 40)
    s.use(P.glaze("#f29ab4")).round(x, y, [(17.5, 101), (18, 110), (15, 113), (0.1, 114)], 32)
    s.use(P.glaze("#9fdcc9")).ring(x, y, 30, 28.1, 2.2, 40)
    s.ring(x, y, 40, 28.1, 2.2, 40)
    s.done()


def flour(x, y):
    """A paper sack, its top rolled down, a scoop standing in it."""
    s = Built("flour")
    s.use(P.plain("#f0e2c9", second="#e2d0b2", mottle=0.08))
    rows = ((0, 46, 32), (6, 50, 35), (40, 52, 37), (78, 48, 33), (92, 46, 31))
    def ring(up, a, b):
        return [(x + a * math.copysign(abs(math.cos(t)) ** 0.55, math.cos(t)), y + b * GROUND_Y * math.copysign(abs(math.sin(t)) ** 0.55, math.sin(t)), up + 1.2 * math.sin(5 * t)) for t in (TAU * k / 48 for k in range(48))]
    s.loft([ring(*r) for r in rows])
    for k in range(3):
        s.loft([ring(88 + 3 * k, 48, 33), ring(91 + 3 * k, 50, 35), ring(94 + 3 * k, 48, 33), ring(94 + 3 * k, 42, 27)])
    s.use(P.cream("#fffaf2")).loft([ring(91, 43, 28), ring(99, 30, 19), ring(103, 12, 8)])
    s.use(P.oak(1)).rod([(x + 8, y, 96), (x + 30, y - 8, 134), (x + 32, y - 9, 138)], [4.5, 5.5, 3], 14)
    s.use(P.glaze("#ef8fab")).orb(x, y + 37 * GROUND_Y, 46, 15, (1, 0.14, 1), 3)
    s.done()


def wooden_spoon(x, y, angle):
    s, spot = Built("spoon"), turned(x, y, angle)
    s.use(P.birch()).rod([(*spot(a), 6 + 0.02 * (a + 100)) for a in (-100, -96, 0, 70, 84)], [3, 6, 5, 5, 7], 14)
    oval = lambda q, up: [(*spot(108 + 30 * q * math.cos(t), 20 * q * math.sin(t)), up) for t in (TAU * k / 36 for k in range(36))]
    s.loft([oval(0.5, 1), oval(0.9, 5), oval(1, 11), oval(0.9, 12), oval(0.7, 8), oval(0.3, 6)])
    s.done()


def stand():
    flour(-96, 110)
    milk(-178, 190)
    eggs(-118, 330)
    wooden_spoon(-66, 560, 1.2)
    rolling_pin(-230, 660, 1.45)
    spilled(1752, 150)
    rack(1752, 420, 212, 96)
    for k, (x, y, kind, lid) in enumerate(((1690, 660, "cookies", "#9fdcc9"), (1758, 708, "puffs", "#f5d27a"))):
        s = Built(f"jar-{k}")
        jar(s, x, y, 0, 30, 84, kind, random.Random(k), lid)
        s.done()
