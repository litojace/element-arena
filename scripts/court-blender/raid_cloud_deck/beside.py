"""What stands on the clouds beside the bed: a pair of slippers as big as boats,
and a stool with a night lamp, a book and a cup. And the clouds."""
import math

import courtkit  # noqa: F401
import numpy as np
from fogsea import lay

from built import Built, at
from . import palette as P
from . import plan

TOP = plan.CLOUD_TOP


def slipper(n, x, y):
    s = Built(f"slipper-{n}")
    turn = math.pi + 0.34 - 0.22 * n   # their openings toward us, as they were stepped out of
    c, d = math.cos(turn), math.sin(turn)

    def spot(along, across, up):
        """Along the foot (heel to toe), across it."""
        dx, dy = across * c - along * d, along * c + across * d
        return at(x + dx, y + dy * 0.65, TOP + 4 + up)
    half = lambda a: 36 * (1 + 0.14 * a) * math.sqrt(max(0, 1 - abs(a) ** 3.2))
    # Close together at heel and toe, where the sole rounds down to nothing.
    rows = np.sin(np.linspace(-math.pi / 2, math.pi / 2, 44))
    thick = lambda a: 15 * min(1.0, (1 - abs(a)) / 0.05) ** 0.5
    # The sole, then the soft upper over the toes.
    s.use(P.wool(True))
    s.sheet([[spot(86 * a, half(a) * 1.06 * math.cos(t), thick(a) * max(0, math.sin(t)) ** 0.5) for t in np.linspace(math.pi, 0, 15)] for a in rows])
    # Where the foot goes: a soft bed, sunk a little.
    s.use(P.felt())
    s.sheet([[spot(74 * a - 4, half(a) * 0.80 * k, 15.6) for k in np.linspace(-1, 1, 9)] for a in rows])
    s.use(P.wool())
    toe = np.linspace(-0.05, 0.99, 22)
    s.sheet([[spot(86 * a, half(a) * 1.10 * math.cos(t), 6 + (40 + 10 * math.sin(a * 2.6)) * math.sqrt(max(0, 1 - max(0, a) ** 3.2)) * math.sin(t) ** 0.75) for t in np.linspace(math.pi, 0, 21)] for a in toe])
    s.use(P.wool(True))
    a = -0.05
    s.tube([spot(86 * a, half(a) * 1.10 * math.cos(t), 6 + 39 * math.sin(t) ** 0.75) for t in np.linspace(math.pi, 0, 21)], 0.075, 10)
    s.ball(spot(40, 0, 56), 0.16, n=3, rough=0.10)
    s.done()


def stool(x, y):
    s = Built("stool")
    s.use(P.wood(True))
    for dx, dy in ((-52, -30), (52, -30), (-52, 24), (52, 24)):
        s.rod([(x + dx * 1.12, y + dy, TOP - 90), (x + dx, y + dy, TOP + 62)], 7, 10)
    s.use(P.wood()).round(x, y - 3, [(74, TOP + 60), (80, TOP + 64), (80, TOP + 72), (76, TOP + 76)], n=44)
    up = TOP + 76
    s.use(P.brass()).round(x - 22, y - 18, [(20, up), (20, up + 4), (6, up + 9), (4, up + 34)])
    s.use(P.glow()).round(x - 22, y - 18, [(32, up + 32), (27, up + 50), (15, up + 66), (11, up + 68)])
    for k, tone in enumerate((2, 1)):
        s.use(P.linen(tone)).block(x + 2 + 4 * k, x + 54 - 3 * k, y - 8, y + 22 - 2 * k, up + k * 9, up + 8 + k * 9)
        s.use(P.page()).block(x + 4 + 4 * k, x + 55 - 3 * k, y - 6, y + 22.6 - 2 * k, up + 2 + k * 9, up + 6.4 + k * 9)
    s.use(P.linen(3)).round(x - 24, y + 26, [(9, up), (12, up + 5), (12, up + 19), (10.5, up + 19), (10, up + 15)])
    s.done()


def build():
    for n, one in enumerate(plan.SLIPPERS):
        slipper(n, *one)
    stool(*plan.STOOL)


def clouds():
    lay((-1000, 2600, -470, 1240), plan.LEVEL, plan.BANKS, long=1.6, across=700, much=0.8,
        puffs=((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34)), calm=0.30, most=1.0, low=-0.20, cells=(8, 11))
