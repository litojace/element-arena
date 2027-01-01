"""The hall's alcove, in the very middle of the back wall: a painted scroll on
warm clay, a little pine in a tray to its left, a branch of plum to its
right."""
import math

import courtkit  # noqa: F401
import kit
from kinds import PAVING, THING

from . import palette as P
from .build import Built, at
from .hall import ALCOVE, FOOT, MIDDLE, POST, SILL, WALL, WAVES

DEEP = 15                       # how far it goes back (px of ground)
LEFT, RIGHT = ALCOVE[0] + POST, ALCOVE[1] - POST
BACK_WALL = WALL - DEEP
FLOOR = FOOT - 6
SCROLL = 21, 33, 99             # half its width, where its picture starts and ends
SCROLL_Y = BACK_WALL + 1.4


def room():
    s = Built("alcove", 1).use(P.clay())
    s.block(LEFT - 4, RIGHT + 4, BACK_WALL - 6, BACK_WALL, FLOOR - 4, WAVES + 12, 0)
    for x0, x1 in ((LEFT - 6, LEFT), (RIGHT, RIGHT + 6)):
        s.block(x0, x1, BACK_WALL, WALL, FLOOR, WAVES + 4, 0)
    s.use(P.cedar(1)).block(LEFT, RIGHT, BACK_WALL, WALL + 2, FLOOR - 3, FLOOR, 0.004)
    s.done(PAVING)
    s = Built("alcove-sill", 2).use(P.lacquer())
    s.block(LEFT, RIGHT, WALL, WALL + 5, SILL, FLOOR + 1, 0.014)
    s.done(THING)


def painted(s, ring, lift):
    """A flat shape painted on the scroll."""
    s.add([at(MIDDLE + x, SCROLL_Y + 0.5 + lift, up) for x, up in ring], [tuple(range(len(ring)))])


def scroll():
    """A red sun over two peaks in the mist, on silk, with no word on it."""
    half, low, high = SCROLL
    s = Built("scroll", 3).use(P.cloth("#4b6f78", "#3f606a"))
    s.block(MIDDLE - half, MIDDLE + half, SCROLL_Y - 0.6, SCROLL_Y, low, high, 0)
    s.use(P.cloth("#d9b56a", "#c9a256"))
    s.block(MIDDLE - half + 3, MIDDLE + half - 3, SCROLL_Y - 0.6, SCROLL_Y + 0.2, low + 9, high - 10, 0)
    s.use(P.plain("#f7efdc", "#f0e5cb", worn=0))
    s.block(MIDDLE - half + 4.5, MIDDLE + half - 4.5, SCROLL_Y - 0.6, SCROLL_Y + 0.4, low + 11, high - 12, 0)
    foot, edge = low + 11, half - 5
    s.use(P.plain("#d4493f", worn=0))
    painted(s, [(6 + 6.2 * math.cos(a * math.tau / 24), high - 21 + 6.2 * math.sin(a * math.tau / 24)) for a in range(24)], 0.1)
    for colour, lift, ring in (
            ("#a9b9b4", 0.2, [(-edge, foot + 14), (-9, foot + 31), (-5, foot + 28), (4, foot + 17), (edge, foot + 20), (edge, foot + 9), (-edge, foot + 9)]),
            ("#5f7a78", 0.3, [(-edge, foot + 7), (-4, foot + 12), (6, foot + 23), (10, foot + 20), (edge, foot + 11), (edge, foot + 3), (-edge, foot + 3)])):
        s.use(P.plain(colour, worn=0))
        painted(s, ring, lift)
    s.use(P.lacquer())
    for up, r in ((low, 2.2), (high, 1.5)):
        s.rod([(MIDDLE - half - 3, SCROLL_Y + 1, up), (MIDDLE + half + 3, SCROLL_Y + 1, up)], r, 10)
    s.use(P.brass())
    for side in (-1, 1):
        s.rod([(MIDDLE + side * (half + 2.4), SCROLL_Y + 1, low), (MIDDLE + side * (half + 4.4), SCROLL_Y + 1, low)], 2.6, 10)
    s.done(THING)


def pine(x):
    """A little pine in a blue tray on a lacquer stand: three flat clouds of
    needles on a bent trunk."""
    y = WALL - 5
    s = Built("pine", 4).use(P.lacquer())
    s.block(x - 22, x + 22, y - 7, y + 6, FLOOR + 5, FLOOR + 8, 0.008)
    for side in (-1, 1):
        s.block(x + side * 17 - 2, x + side * 17 + 2, y + 1, y + 5, FLOOR, FLOOR + 5, 0.004)
    up = FLOOR + 8
    s.use(P.plain("#3f6a86", "#335a74", rough=0.35)).block(x - 16, x + 16, y - 5, y + 4, up, up + 7, 0.02)
    s.use(kit.hue("#6f8f43", second="#587637", grain=40, bump=0.5, worn=0, vary=0)).ball(at(x, y, up + 7), 0.13, (1.05, 0.5, 0.18), 2, 0.1)
    s.use(P.plain("#7a5236", "#5c3c28", bump=0.4))
    trunk = [(x - 3, 6), (x - 7, 15), (x + 1, 23), (x + 6, 31), (x + 1, 41)]
    s.tube([at(a, y, up + b) for a, b in trunk], [0.030, 0.026, 0.021, 0.016, 0.010], 8)
    for a, b, wide in ((-15, 21, 11), (15, 30, 11), (0, 43, 13)):
        s.use(P.plain("#7a5236")).tube([at(x + a * 0.2, y, up + b - 4), at(x + a, y, up + b - 1)], [0.011, 0.007], 6)
        for k, (dx, size, tone) in enumerate(((-0.45, 0.62, "#3f6f3b"), (0.45, 0.62, "#4a7c42"), (0, 0.82, "#5d9450"))):
            s.use(kit.hue(tone, second="#37632f", grain=50, mottle=0.2, bump=0.7, worn=0, vary=0))
            s.ball(at(x + a + dx * wide, y + k * 0.8, up + b + (2 if k == 2 else 0)), wide * size / 100, (1, 0.7, 0.55), 3, 0.25)
    s.done(THING)


def plum(x):
    """A branch of plum in a pale vase."""
    y = WALL - 5
    s = Built("plum", 5).use(P.lacquer()).round(x, y, [(13, FLOOR), (13, FLOOR + 3)], 30)
    s.use(P.plain("#e7ded0", "#d8cbb8", rough=0.3, worn=0))
    s.round(x, y, [(5, FLOOR + 3), (9, FLOOR + 9), (10.5, FLOOR + 16), (8, FLOOR + 23), (4, FLOOR + 27), (4.8, FLOOR + 30)], 30)
    s.use(P.plain("#6b9aa6", worn=0, rough=0.3)).round(x, y, [(10.75, FLOOR + 14), (10.75, FLOOR + 17.5)], 30, close=False)
    foot = FLOOR + 29
    boughs = ([(0, 0), (-5, 14), (-3, 26), (-12, 43)], [(-4, 17), (8, 27), (20, 32)], [(-4, 29), (4, 40), (5, 50)])
    s.use(P.plain("#5d4030", bump=0.3))
    for bough in boughs:
        s.tube([at(x + a, y, foot + b) for a, b in bough], [0.018, 0.015, 0.012, 0.007][:len(bough)], 7)
    for n, (a, b) in enumerate(((-12, 43), (-7, 35), (-4, 22), (3, 23), (12, 29), (20, 32), (0, 35), (5, 50), (4, 42), (-9, 30))):
        bloom(s, x + a + (n % 3 - 1) * 1.5, y + 2, foot + b, 3.6 if n % 3 else 2.8)
    s.done(THING)


def bloom(s, x, y, up, r):
    for k in range(5):
        a = k * math.tau / 5 + 0.3
        s.use(P.plain(P.PETAL[k % 2], worn=0)).ball(at(x + r * 0.62 * math.cos(a), y, up + r * 0.62 * math.sin(a)), r * 0.55 / 100, (1, 0.35, 1), 2)
    s.use(P.plain("#e0a63c", worn=0)).ball(at(x, y + 1.2, up), r * 0.3 / 100, n=1)


def stand():
    room()
    scroll()
    pine(MIDDLE - 108)
    plum(MIDDLE + 108)
