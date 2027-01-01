"""The wall behind the counter: a marble foot, mint tiles, two shelves of
sweets to each side and, in the middle, the cook's tools on a brass rail."""
import math
import random

import courtkit  # noqa: F401
from kit import TAU

from . import palette as P
from .built import Built
from .pantry import shelf

WEST, EAST = -830, 2430
FOOT, FACE = 14, 8          # where the marble foot and the tiled face stand (px)
STONE, TOP = 17, 156        # how high the foot and the tiles go (drawn px)
WIDE, HIGH = 40, 18.5       # one tile
SHELVES = (70, 580, 2), (1020, 1530, 3), (-620, -110, 5), (1710, 2220, 4)
RAIL = 660, 940
OPENING = 604, 996, 138     # the window's: from x to x, and its sill's height (px)


def tiles():
    """Laid in running bond, each a little different, pale joints between."""
    s, r = Built("tiles"), random.Random(5)
    x0, x1, sill = OPENING
    s.use(P.plain(P.GROUT)).block(WEST, EAST, FACE - 6, FACE - 1.2, 0, sill - 10, 0.002)
    for a, b in ((WEST, x0), (x1, EAST)):
        s.block(a, b, FACE - 6, FACE - 1.2, sill - 12, TOP, 0.002)
    for j in range(math.ceil((TOP - STONE) / HIGH)):
        up = STONE + 1 + j * HIGH
        x = WEST - (WIDE / 2 if j % 2 else 0)
        while x < EAST:
            top = sill - 10 if x0 - WIDE < x < x1 else TOP
            if up + 3 > top:
                x += WIDE
                continue
            s.use(P.enamel(P.TILES[r.choice((0, 0, 1, 1, 2, 3))], worn=0.5)).block(x + 1, x + WIDE - 1, FACE - 2, FACE + r.uniform(-0.15, 0.15), up + 1, min(up + HIGH - 1, top), 0.012)
            x += WIDE
    s.done()


def foot():
    s = Built("upstand")
    s.use(P.hue("#e3dcd4", second="#d3cac6", rough=0.3, mottle=0.06, grain=9, bump=0.03, worn=0.35, vary=0))
    for x in range(WEST - 30, EAST, 400):
        s.block(x + 0.5, x + 399.5, FACE - 2, FOOT, 0, STONE, 0.022)
    s.done()


def tools():
    """Seven on their hooks, the middle one over the court's middle."""
    s = Built("tools")
    up, y = 98, 17
    s.use(P.brass()).rod([(RAIL[0], y, up), (RAIL[1], y, up)], 1.5, 10)
    for x in (RAIL[0], RAIL[1]):
        s.orb(x, y, up, 3.4, (1, 1, 1), 2)
    for x in (RAIL[0] + 14, RAIL[1] - 14):
        s.rod([(x, FACE, up), (x, y, up)], 1.3, 8)
    made = ladle, spatula, whisk, spoon, whisk, slotted, ladle
    tones = "#f08aa8", "#7fd0b8", "#f5cf6e", "#b49cf0", "#f5cf6e", "#7fd0b8", "#f08aa8"
    for k, (make, tone) in enumerate(zip(made, tones)):
        x = 800 + (k - 3) * 37
        s.use(P.brass()).rod([(x, y, up + 1.8), (x, y + 2.4, up), (x, y + 1.6, up - 4)], 0.8, 6)
        s.use(P.glaze(tone)).rod([(x, y + 1, up - 3.5), (x, y + 1, up - 6), (x, y + 1, up - 27), (x, y + 1, up - 30)], [1.3, 2.5, 2.1, 1.3], 10)
        s.use(P.steel()).rod([(x, y + 1, up - 29), (x, y + 1, up - 44)], 1.0, 8)
        make(s, x, y + 1, up - 44)
    s.done()


def whisk(s, x, y, up):
    for k in range(5):
        t = math.pi * k / 5
        s.rod([(x + 7.5 * math.sin(v) * (0.6 + 0.4 * u) * math.cos(t), y + 5 * math.sin(v) * math.sin(t), up + 2 - 26 * u) for v, u in ((TAU * i / 20, 0.5 - 0.5 * math.cos(TAU * i / 20)) for i in range(21))], 0.5, 6)


def _disk(s, x, y, up, wide, high, back=-1.0):
    oval = lambda q, out: [(x + wide * q * math.cos(t), y + out, up + high * q * math.sin(t)) for t in (TAU * i / 28 for i in range(28))]
    s.loft([oval(0.96, back), oval(1, 0), oval(0.94, 0.8), oval(0.7, 0.2), oval(0.2, -0.6)])


def ladle(s, x, y, up):
    _disk(s, x, y, up - 9, 9.5, 9.5)


def spoon(s, x, y, up):
    s.use(P.oak(1))
    _disk(s, x, y, up - 11, 7.5, 12)


def slotted(s, x, y, up):
    _disk(s, x, y, up - 10, 8.5, 10.5)
    s.use(P.plain("#8fb9ae", worn=0))
    for k in (-1, 0, 1):
        s.block(x + 4 * k - 0.9, x + 4 * k + 0.9, y, y + 1.1, up - 16, up - 5, 0.002)


def spatula(s, x, y, up):
    s.use(P.glaze("#f6ecdd")).block(x - 7, x + 7, y - 1, y + 1, up - 24, up + 1, 0.03)


def stand():
    tiles()
    foot()
    for k, (x0, x1, seed) in enumerate(SHELVES):
        shelf(f"shelf-{k}", x0, x1, seed)
    tools()
