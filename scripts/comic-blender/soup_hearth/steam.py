"""The soup's steam as it rises, drawn by moments: a little of it all the
time, and a whole breath of it on each note the pot sings. Every wisp is born
at its own place along the pot's mouth and goes straight up from there: it
widens, thins and is gone up the chimney, behind the arch's stones.

Lengths are the frame's units (3600 by 900); moments ms of its picture.
"""
import math
import os
import sys
from dataclasses import dataclass

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402

import world_noise as wn  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402

F = np.float32
# The pot's notes (POT_SINGS, backdrops/premiere-places.ts), and how high the
# breath of each goes: as the tune does.
NOTES = tuple(zip((900, 1330, 1760, 2190), (165, 190, 215, 245)))
SIMMERS = 1200  # one round of the little steam there always is, ms
CALM = 3600     # from here on there is only that, so here it begins again
ENDS = CALM + SIMMERS
EVERY = 80
MOMENTS = tuple(range(0, ENDS, EVERY))
MOUTH = (1238, 1432, 475)  # its left and right end, and the rim's upper edge
BOX = (1150, 336, 370, 142)  # left, top, width, height
# The foot of the arch's stones, off the picture: the pot hangs behind them.
ARCH = ((1130, 381), (1173, 360), (1183, 359), (1232, 348), (1283, 342), (1293, 347), (1341, 348), (1360, 342), (1413, 345), (1477, 359), (1530, 380))
LIGHT, SHADE, FIRELIT = "#fff8ec", "#cfc0b6", "#f6bd8b"


@dataclass(frozen=True)
class Wisp:
    x: float
    born: float
    lives: float
    high: float   # how far up it gets
    wide: float   # half of it, as it is born
    thick: float
    turn: float   # which way it curls, and when
    trail: float = 38  # from one of its puffs to the next, ms


# Along the mouth: where, how soon after the note, how wide and how high.
ALONG = ((0.05, 60, 0.9, 0.72), (0.21, 20, 1.25, 0.95), (0.37, 80, 0.8, 0.80), (0.52, 0, 1.45, 1.05), (0.68, 45, 1.0, 0.86), (0.82, 30, 1.2, 0.98), (0.96, 90, 0.8, 0.66))


def _breath(nth, sung, high):
    """One note: wisps all along the mouth, no two alike, and never the same
    ones together on the next."""
    for i, (along, late, wide, share) in enumerate(ALONG if nth % 2 else [(1 - a, *rest) for a, *rest in ALONG]):
        x = MOUTH[0] + 10 + (MOUTH[1] - MOUTH[0] - 20) * along
        yield Wisp(x, sung + late, 860 + 90 * math.sin(4 * i + nth), high * share, 10.5 * wide, 1.15, 1.9 * i + nth, 22)


def _simmer(x, late, high, lives=1150, wide=9, thick=0.55):
    """One of the little ones, which comes again every round."""
    first = late - SIMMERS
    return [Wisp(x, first + n * SIMMERS, lives, high, wide, thick, x) for n in range(2 + ENDS // SIMMERS)]


WISPS = (
    # Low over the soup, one soft bank of it from side to side, which the rest come out of.
    *(w for i in range(18) for w in _simmer(MOUTH[0] + 8 + (MOUTH[1] - MOUTH[0] - 16) * (i * 5 % 9) / 8, SIMMERS * i / 18, 30 + 4 * (i % 3), 620, 15, 0.50)),
    *(w for x, late, high in ((1262, 0, 84), (1300, 620, 110), (1338, 260, 96), (1374, 880, 116), (1410, 440, 88)) for w in _simmer(x, late, high)),
    *(w for nth, (sung, high) in enumerate(NOTES) for w in _breath(nth, sung, high)),
)
PUFFS = 9  # a wisp is so many soft puffs, one after the other


def picture(t, scale):
    """The steam at t, `scale` px for each unit: colour and how much it hides."""
    left, top, w, h = BOX
    y, x = np.mgrid[0:round(h * scale), 0:round(w * scale)].astype(F)
    x, y = (x + 0.5) / scale + left, (y + 0.5) / scale + top
    clear = np.ones(x.shape, F)
    lit = np.zeros(x.shape, F)
    held = np.full(x.shape, 1e-4, F)
    for i, one in enumerate(WISPS):
        for p in range(PUFFS):
            a = (t - one.born - one.trail * p) / one.lives
            if not 0 < a < 1:
                continue
            up = one.high * (1 - 0.04 * p) * (1 - (1 - a) ** 2.1)
            round_ = one.wide * (1 - 0.06 * p) * (1 + 2.9 * a ** 0.75)
            tall = round_ * (1.9 - 0.7 * a)
            mid = one.x + 9 * a * math.sin(one.turn + 4.2 * a - 0.5 * p)
            dx, dy = (x - mid) / round_, (y - (MOUTH[2] + 6 - up)) / tall
            far = np.hypot(dx, dy)
            if far.min() > 1.9:
                continue
            # Its own curls, which go up with it and open as it does.
            curl = wn.at((x - mid) / (1 + 1.6 * a) + 300 * i, (y + up) / (1 + 1.6 * a), 17, 883, 3) - 0.5
            body = smooth(1.0, 0.1, far + curl * (0.5 + 1.5 * a))
            thin = smooth(0, 0.07, a) * (1 - a) ** 1.1 * one.thick * 0.46 * (1 - p / PUFFS) ** 0.6
            clear *= 1 - body * thin
            lit += body * thin * smooth(-0.8, 0.8, dx + curl * 1.5 - 0.3 * dy)
            held += body * thin
    hides = (1 - clear) * smooth(MOUTH[2] - 0.5, MOUTH[2] - 2.5, y)
    hides *= smooth(-0.5, 1.5, y - np.interp(x[0], *zip(*ARCH))[None])
    colour = mix(rgb(SHADE), rgb(LIGHT), lit / held)
    colour = mix(colour, rgb(FIRELIT), smooth(MOUTH[2] - 90, MOUTH[2], y) * 0.5)
    return np.dstack([colour, hides]).astype(F)
