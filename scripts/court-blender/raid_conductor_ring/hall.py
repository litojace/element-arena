"""The concert hall itself: the ledge round the roof, and its front wall with
tall lit windows, going down into the clouds."""
import math

import courtkit  # noqa: F401

from built import Built
from . import palette as P
from . import plan

LEFT, RIGHT = -plan.LEDGE["side"], 1600 + plan.LEDGE["side"]


def ledge():
    """A flat slate walk at the back and the sides, edged in copper."""
    up, back = plan.LEDGE["up"], -plan.LEDGE["back"]
    s = Built("ledge")
    for x0, x1, y0, y1 in ((LEFT, 1600 - 1600, back, 900), (1600, RIGHT, back, 900), (0, 1600, back, 0)):
        s.use(P.slate()).block(x0, x1, y0, y1, plan.BELOW, up, 0.02)
    s.use(P.copper(1))
    # The sides' strips stop at the back ones, so that no two share a top.
    for x0, x1, y0, y1 in ((-10, 0, 0, 900), (1600, 1610, 0, 900), (-10, 1610, -10, 0), (LEFT - 8, LEFT + 10, back + 8, 900), (RIGHT - 10, RIGHT + 8, back + 8, 900), (LEFT - 8, RIGHT + 8, back - 6, back + 8)):
        s.block(x0, x1, y0, y1, up - 6, up + 7, 0.02)
    s.done()


def front():
    s = Built("front")
    s.use(P.stone(1)).block(LEFT + 14, RIGHT - 14, 860, 907, plan.BELOW, -4, 0.02)
    # Under the floor's very edge: a copper gutter, then the cornice in steps.
    s.use(P.copper(1)).block(LEFT - 8, RIGHT + 8, 890, 922, -14, -1, 0.05)
    s.use(P.stone())
    for k, out in enumerate((20, 15, 10)):
        s.block(LEFT - out + 8, RIGHT + out - 8, 890, 910 + out / 2, -14 - 9 * (k + 1), -14 - 9 * k, 0.03)
    for k in range(66):
        x = LEFT + 24 + k * (RIGHT - LEFT - 48) / 65
        s.block(x - 9, x + 9, 890, 913, -54, -42, 0.02)
    s.block(LEFT + 6, RIGHT - 6, 890, 911, -112, -103, 0.03)
    wide = (RIGHT - LEFT) / plan.BAYS
    high, low = plan.WINDOW
    for k in range(plan.BAYS + 1):
        x = LEFT + k * wide
        s.use(P.stone()).block(x - 24, x + 24, 888, 917, plan.BELOW, -112, 0.03)
        s.block(x - 31, x + 31, 888, 920, -132, -112, 0.04)
    for k in range(plan.BAYS):
        x, half = LEFT + (k + 0.5) * wide, 52
        arch = [(x + half * math.cos(t), high - half + half * math.sin(t)) for t in (math.pi * n / 14 for n in range(15))]
        s.use(P.stone()).rod([(x + half + 5, 910, low), *((x + (half + 5) * (a - x) / half, 910, high - half + (half + 5) * (b - high + half) / half) for a, b in arch), (x - half - 5, 910, low)], 7, 8)
        s.use(P.glass()).face([(x - half, 908, low), (x + half, 908, low), *((a, 908, b) for a, b in arch)])
        s.use(P.stone()).block(x - half - 16, x + half + 16, 896, 918, low - 12, low, 0.03)
        s.use(P.iron())
        for dx in (-half / 3, half / 3):
            s.rod([(x + dx, 917, low), (x + dx, 917, high - 4)], 2, 6)
        for up in (high - half, high - half - 62, high - half - 124):
            s.rod([(x - half, 917, up), (x + half, 917, up)], 2, 6)
    s.done()


def build():
    ledge()
    front()
