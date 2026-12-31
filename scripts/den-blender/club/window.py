"""The window: a white frame with a cross of bars over its hole in the wall, a
sill with a cactus and a mug on it, and the brass rod the curtains hang on."""
import math

import comickit  # noqa: F401
import kit
from kinds import THING
from kit import TAU, hue
from room import on_wall

from . import palette as P
from .shell import OPENING

ROD_ROW, ROD_OUT = 112.0, 31.0  # clear of the sill and the wainscot's rail
ROD_ENDS = (178.0, 570.0)
SILL_ROW = 322.0  # its top


def frame():
    left, right, top, foot = OPENING
    u, row = (left + right) / 2, (top + foot) / 2
    s = on_wall("window-frame", u, row)
    w, h = right - left, foot - top
    s.use(P.white())
    for side in (-1, 1):  # the casing on the wall, then the sash inside the hole
        s.box((side * (w / 2 + 3), -2.5, 0), (17, 7, h + 10), 1.6)
        s.box((side * (w / 2 - 10), 11, 0), (12, 12, h), 1.6)
    s.box((0, -3, h / 2 + 4), (w + 34, 9, 18), 1.8)
    s.box((0, -4, h / 2 + 14), (w + 42, 13, 5), 1.4)
    clear = w - 32  # between the sash's stiles
    for z in (-h / 2 + 10, h / 2 - 10):
        s.box((0, 11, z), (clear, 12, 12), 1.6)
    s.box((0, 11, 0), (9, 9, h - 32), 1.4)
    for side in (-1, 1):  # the crossbar in two, butted against the upright
        s.box((side * (clear + 9) / 4, 11, 0), ((clear - 9) / 2, 9, 9), 1.4)
    s.box((0, -5, -h / 2 + 7.5), (w + 40, 30, 7), 1.8)   # the sill
    s.box((0, -2, -h / 2 + 2), (w + 24, 10, 6), 1.2)      # and the board under it, down to the rail
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cactus():
    """In its clay pot, a pink flower on its head."""
    s = on_wall("cactus", 322, SILL_ROW, 2, out=6)
    clay, green = P.plain("#d07a4c", second="#b9643c", mottle=0.1), hue("#5fae68", second="#4a9459", mottle=0.12, grain=30, worn=0.1, vary=0, rough=0.8)
    s.use(clay).lathe([(9.5, 0), (13, 18), (15, 18.5), (15, 24), (13, 24), (12.4, 21)], 26, close=False)
    s.use(hue("#5a3d2e", worn=0, vary=0)).lathe([(12.6, 21), (0.4, 22)], 22, close=False)
    ribbed = lambda r, tall, k: [(r * f, z) for f, z in ((0.80, 0), (1.0, tall * 0.25), (1.0, tall * 0.72), (0.82, tall * 0.90), (0.45, tall * 0.985), (0.02, tall))]
    s.use(green).lathe(ribbed(7.4, 36, 0), 24, (0, 0, 21))
    for side, z, tall in ((1, 34, 13), (-1, 38, 11)):
        s.tube([(side * 5, 0, z), (side * 12, 0, z + 0.5), (side * 14.5, 0, z + 4), (side * 14.8, 0, z + tall)], [3.4, 3.6, 3.6, 3.3], 14)
        s.ball((side * 14.8, 0, z + tall), 3.3, n=2)
    s.use(P.plain("#f7f2dd"))
    for i in range(6):  # its ribs, picked out in fine spines
        a = -math.pi / 2 + (i - 2.5) * 0.44
        for z in range(27, 54, 5):
            s.ball((7.5 * math.cos(a), 7.5 * math.sin(a), z + 1.5 * (i % 2)), 0.55, n=1)
    s.use(P.plain("#f58fb0"))
    for i in range(7):
        a = i * TAU / 7
        s.ball((2.6 * math.cos(a), 2.6 * math.sin(a), 58), 2.1, (1, 1, 0.8), 2)
    s.use(P.plain("#ffd65b")).ball((0, 0, 59.4), 1.5, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def mug():
    s = on_wall("mug", 428, SILL_ROW, 3, out=7)
    s.use(P.plain("#86bfe0", second="#75b0d4", rough=0.35)).lathe([(9, 0), (10.4, 1.5), (10.8, 22), (10.2, 22.6), (9.4, 22), (9.0, 3), (0.2, 2.6)], 30, close=False)
    s.tube([(10 + 6.5 * math.sin(a), 0, 12 + 6.5 * math.cos(a)) for a in [0.25 + k / 12 * 2.65 for k in range(13)]], 1.7, 10)
    s.use(P.plain("#f4ead6", rough=0.4)).lathe([(10.75, 14), (11.0, 14.2), (11.05, 17.6), (10.8, 17.8)], 30, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rod():
    (a, b), mid = ROD_ENDS, sum(ROD_ENDS) / 2
    s = on_wall("curtain-rod", mid, ROD_ROW, 4, out=ROD_OUT)
    s.use(P.brass()).tube([(a - mid, 0, 0), (b - mid, 0, 0)], 2.6, 14)
    for x in (a - mid, b - mid):
        side = math.copysign(1, x)
        s.ball((x + side * 5, 0, 0), 7.2, n=3)
        s.ball((x - side * 1.5, 0, 0), 4.0, (0.6, 1, 1), 2)
    for x in (a - mid + 9, b - mid - 9):  # what holds it: an arm from a plate on the wall
        s.tube([(x, 0, 0), (x, ROD_OUT - 1, -1.5)], 2.0, 10)
        s.box((x, ROD_OUT - 1.2, -1.5), (9, 2.4, 15), 0.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    frame()
    cactus()
    mug()
    rod()
