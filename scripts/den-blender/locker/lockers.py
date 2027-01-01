"""The bank of ten steel lockers, one of them open: its shelf, what stands on
it, sneakers and a ball. Its gold door and the jersey on its hook move, so
each is a picture of its own."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from outlines import disc, rect, star
from pictures import places
from room import FOOT_ROW, pin

from . import palette as P
from . import team_kit

_PLACE = places("locker")["lockers"]  # the drawing stands on the same
LEFT, WIDE, COUNT, OPEN = float(_PLACE["left"]), float(_PLACE["wide"]), _PLACE["count"], _PLACE["open"]
TOP, FOOT = float(_PLACE["top"]), float(_PLACE["foot"])  # the doors' own top and foot
DEEP = 54.0               # how far the bank comes out from the wall
RIGHT = LEFT + COUNT * WIDE


def left_of(i):
    return LEFT + i * WIDE


def _front(s, u, row, out=0.0):
    """What comes next is laid out on the lockers' front, from there."""
    return pin(s, u, row, DEEP + out)


def bank():
    s = Shape("lockers", 2)
    wide, tall = RIGHT - LEFT, FOOT - TOP
    _front(s, LEFT, FOOT).use(P.frame())
    x0 = OPEN * WIDE
    for a, b in ((0, x0), (x0 + WIDE, wide)):  # both sides of the open one
        s.box(((a + b) / 2, DEEP / 2, tall / 2), (b - a, DEEP, tall), 1.0)
    s.box((x0 + WIDE / 2, DEEP / 2, tall + 0.5), (WIDE, DEEP, 3), 0.5)
    s.slab([(-8, tall + 13), (-5, tall), (wide + 5, tall), (wide + 8, tall + 13)], -7, DEEP)  # the cap
    _front(s, LEFT, FOOT_ROW + 4).use(P.slot())
    s.box((wide / 2, DEEP / 2 + 3, 10), (wide - 6, DEEP - 6, 20), 1.0)  # the plinth it stands on
    for i in range(COUNT):
        if i != OPEN:
            _door(s, i)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _door(s, i):
    w, h = WIDE - 9, FOOT - TOP - 7
    _front(s, left_of(i) + WIDE / 2, (TOP + FOOT) / 2)
    s.use(P.door()).box((0, -1.5, 0), (w, 5, h), 1.8)
    s.box((0, -4.0, 0), (w - 12, 2, h - 12), 1.0)
    s.use(P.slot())
    for z in [h / 2 - 20 - 9 * k for k in range(5)] + [-h / 2 + 18 + 9 * k for k in range(3)]:
        s.box((0, -4.6, z), (w - 38, 1.4, 4.0), 0.4)
    s.use(P.door())
    for z in [h / 2 - 17 - 9 * k for k in range(5)] + [-h / 2 + 21 + 9 * k for k in range(3)]:
        s.box((0, -6.0, z), (w - 37, 3.4, 1.8), 0.5, (0.5, 0, 0))  # each slot's lip
    s.use(P.steel())
    s.box((0, -5.4, h / 2 - 76), (w - 44, 1.6, 17), 0.6)
    for z in (h / 2 - 32, -h / 2 + 32):
        s.box((-w / 2, -4.5, z), (5, 3, 17), 0.8)
    s.use(P.plain(P.PAPER, worn=0)).box((0, -6.4, h / 2 - 76), (w - 50, 0.6, 12), 0.2)
    s.use(P.slot()).box((w / 2 - 15, -4.6, 0), (12, 1.6, 42), 0.5)
    s.use(P.steel()).box((w / 2 - 15, -7.5, 0), (4.6, 5, 25), 1.4)


def open_one():
    """Inside it: its back and sides, a shelf, a rail, what is kept there."""
    s = Shape("open-locker", 3)
    tall, w = FOOT - TOP, WIDE - 6
    _front(s, left_of(OPEN) + WIDE / 2, FOOT)
    s.use(P.slot()).box((0, DEEP - 10, tall / 2), (w, 2, tall), 0.2)  # clear of the wall's stripe
    s.use(P.frame())
    for side in (-1, 1):
        s.box((side * w / 2, DEEP / 2, tall / 2), (3, DEEP, tall), 0.5)
    s.box((0, DEEP / 2, 1.5), (w, DEEP, 3), 0.5)
    s.use(P.steel()).box((0, DEEP / 2 + 2, tall - 44), (w - 4, DEEP - 6, 3.2), 0.6)
    s.tube([(-w / 2, DEEP * 0.45, tall - 60), (w / 2, DEEP * 0.45, tall - 60)], 1.6, 10)
    y = DEEP * 0.45
    # On the shelf: a cap and a spray can.
    team_kit.cap(s, (-10, y, tall - 42), P.GOLD, 0.92, peak=(-0.97, -0.25, 0))
    s.use(P.plain(P.MINT, rough=0.35)).lathe([(6.5, tall - 42), (6.5, tall - 19), (5, tall - 16)], 24, at=(22, y, 0))
    s.use(P.steel()).lathe([(4, tall - 16), (4, tall - 10)], 18, at=(22, y, 0))
    # At its foot: sneakers and a ball.
    s.use(P.plain(P.PAPER, rough=0.6)).ball((20, y, 24), 21, n=4)
    s.use(P.plain("#56585f"))
    for turn in (-0.5, 0.5):
        s.tube([(20 + 21.2 * math.cos(a) * math.cos(turn), y - 21.2 * abs(math.sin(a)) * 1.0, 24 + 21.2 * math.sin(turn) * math.cos(a * 0.5)) for a in np.linspace(0, math.pi, 20)], 0.7, 6)
    team_kit.sneaker(s, (-19, y + 6, 3), P.HOT, 0.98)
    team_kit.sneaker(s, (-23, y - 13, 3), P.HOT, 0.98)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def jersey():
    """Paper white with a gold star and hem, on the rail."""
    s = Shape("jersey", 5)
    tall = FOOT - TOP
    _front(s, left_of(OPEN) + WIDE / 2, FOOT)
    y, top = DEEP * 0.45 - 3, tall - 70
    s.use(P.steel()).tube([(0, y + 3, tall - 58), (0, y, tall - 64), (0, y, top + 3)], 1.1, 8)
    outline = [(-22, top), (-9, top + 3), (0, top - 5), (9, top + 3), (22, top), (35, top - 23), (23, top - 30), (22, top - 98), (-22, top - 98), (-23, top - 30), (-35, top - 23)]
    s.use(P.plain("#f6efdf", second="#eee5d2", worn=0)).slab(outline[::-1], y - 5, y + 5)
    s.use(P.cloth(P.GOLD)).slab(rect(44.4, 11, 0, top - 86), y - 5.8, y + 5)
    s.slab(star(14, 0, top - 46), y - 6.4, y - 4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def door():
    """Gold, open to the left, with a mirror and a note on its inside."""
    s = Shape("door", 6)
    tall = FOOT - TOP - 4
    _front(s, left_of(OPEN) + 3, FOOT - 2)
    out, swing = WIDE - 8, math.radians(126)  # past a right angle: we see its inside
    dx, dy = math.cos(swing), -math.sin(swing)
    at = lambda along, off, z: (along * dx - off * dy, along * dy + off * dx, z)
    def leaf(a0, a1, z0, z1, off0, off1):
        v = [at(a, off, z) for off in (off0, off1) for a, z in ((a0, z0), (a1, z0), (a1, z1), (a0, z1))]
        s.add(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
    s.use(P.gold())
    leaf(0, out, 0, tall, 0, 4)
    for a0, a1, z0, z1 in ((0, 6, 0, tall), (out - 6, out, 0, tall), (0, out, 0, 6), (0, out, tall - 6, tall)):
        leaf(a0, a1, z0, z1, 4, 7)  # its folded rim
    s.use(P.plain("#cfe8f2", rough=0.2, worn=0))
    leaf(22, 66, tall - 92, tall - 30, 4, 6)
    s.use(P.plain(P.PAPER, worn=0))
    leaf(26, 60, tall - 160, tall - 122, 4, 5.2)
    s.use(P.plain("#f7fcfe", worn=0))  # the light in the mirror
    for a, wide in ((30, 7), (42, 3.5)):
        s.add([at(x, 6.3, z) for x, z in ((a, tall - 80), (a + wide, tall - 80), (a + wide + 13, tall - 42), (a + 13, tall - 42))], [(0, 1, 2, 3), (3, 2, 1, 0)])
    s.use(P.plain(P.HOT, worn=0))  # a dot on the note
    s.add([at(43 + 6 * math.cos(q), 5.6, tall - 141 + 6 * math.sin(q)) for q in np.linspace(0, math.tau, 18)[:-1]], [tuple(range(17)), tuple(range(17))[::-1]])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _padlock(i, colour):
    s = Shape(f"padlock{i}", i)
    _front(s, left_of(i) + WIDE / 2 + WIDE / 2 - 4.5 - 15, (TOP + FOOT) / 2 + 16, 9)
    s.use(P.steel()).tube([(6 * math.cos(a), 0, 8 + 7 * math.sin(a)) for a in np.linspace(0, math.pi, 12)], 1.5, 8)
    s.use(P.plain(colour, rough=0.4)).box((0, 0, 0), (19, 7, 16), 2)
    s.use(P.slot()).slab(disc(2.2, 0, 0, 14), -4, -3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stickers():
    s = Shape("stickers", 7)
    out = 6.0
    for u, row, outline, colour in ((left_of(0) + 40, 372, star(13, 0, 0), P.GOLD), (left_of(9) + 40, 366, [(4, 18), (-11, -3), (-2, -3), (-5, -18), (11, 4), (2, 4)], P.GOLD), (left_of(1) + 40, 380, disc(11), P.HOT)):
        _front(s, u, row, out).use(P.plain("#fdf8ec", worn=0)).slab([(x * 1.25, z * 1.25) for x, z in outline], 0, 0.6)
        s.use(P.plain(colour, worn=0)).slab(outline, -0.6, 0)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    bank()
    open_one()
    _padlock(1, P.HOT)
    _padlock(5, "#a9b1ba")
    stickers()
