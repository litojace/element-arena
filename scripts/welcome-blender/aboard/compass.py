"""The compass by Voltkit: a brass bowl under a hood, a white dial behind a
round glass, on a turned post."""
import math

import numpy as np
from kinds import LITTLE
from measure import Place

from . import paints
from .turning import around, facing, plate, ring, stood

FOOT = Place(-304, 20)
TILT = 0.16                             # its face, turned up a little
DIAL = np.array((0, -5.0, 38.6))        # the middle of its face
BOWL, FACE = 13.0, 10.0                 # how big round the bowl and the dial are

FROM_BELOW = dict(begin=-math.pi / 2, end=1.5 * math.pi)  # a ring's ends meet out of sight


def on(x, z, out=0.0):
    """A point of the dial: across, up, and out toward us."""
    a, b, face = facing(TILT)
    return tuple(DIAL + a * x + b * z + face * out)


def post(s):
    s.use(paints.wood(1)).lathe([(13, 0), (13, 2.8), (12.2, 3.6)], 48)
    s.use(paints.wood(0)).lathe([(10.6, 3.4), (10.6, 5.2), (7.0, 7.4), (5.2, 11), (5.0, 15), (6.6, 19), (6.6, 20.5), (5.2, 22), (6.4, 24.4)], 48)
    s.use(paints.brass())
    s.lathe([(10.7, 4.0), (11.3, 4.6), (10.7, 5.2)], 48, close=False)
    s.lathe([(6.2, 23.6), (9.6, 25.0), (10.2, 26.4), (9.0, 27.6), (7.0, 28.6)], 48)


def bowl(s):
    """A drum on its side, its rim toward us, and the hood's peak over it."""
    s.use(paints.brass())
    back = [on(0, 0, -13), on(0, 0, -10), on(0, 0, -5), on(0, 0, 0.6)]
    s.tube(back, [6.5, 11.2, BOWL, BOWL], 56)
    ring(s, on(0, 0, 0.6), BOWL - 1.1, 1.5, TILT, n=72, **FROM_BELOW)
    s.use(paints.brass(dark=True))
    ring(s, on(0, 0, 0.9), FACE + 0.5, 0.55, TILT, n=72, **FROM_BELOW)
    peak = lambda r, out: around(DIAL, r, TILT, n=40, begin=0.10 * math.pi, end=0.90 * math.pi, out=out)
    s.use(paints.brass()).sheet([peak(BOWL + 0.6, -6), peak(BOWL + 1.8, 0), peak(BOWL + 1.8, 4.6)][::-1])
    s.sheet([peak(BOWL + 0.4, -6), peak(BOWL + 0.6, 0), peak(BOWL + 0.8, 4.6)])
    s.tube(peak(BOWL + 1.3, 4.6), 0.85, 10)


def dial():
    d = FOOT.facing_us("dial", 82)
    d.use(paints.dial())
    plate(d, on(0, 0, 1.0), FACE, 1.4, TILT, n=64)
    d.use(paints.ink())
    for i in range(8):
        t, long, thick = i * math.tau / 8, *((1.9, 0.34) if i % 2 else (2.6, 0.55))
        d.tube([on((8.9 - long) * math.cos(t), (8.9 - long) * math.sin(t), 1.1), on(8.9 * math.cos(t), 8.9 * math.sin(t), 1.1)], thick, 6)
    for col, way in ((paints.fabric("ROSE"), 1), (paints.fabric("PLUM"), -1)):
        d.use(col).add([on(-1.5 * way, 1.5 * way, 1.5), on(1.5 * way, -1.5 * way, 1.5), on(5.2 * way, 5.2 * way, 1.5), on(0, 0, 2.3)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)])
    d.use(paints.brass()).ball(on(0, 0, 2.0), 1.15, n=3)
    glint(d)
    stood(d, LITTLE)


def glint(d):
    """The dawn along the upper edge of the glass."""
    edge = lambda r: around(DIAL, r, TILT, n=16, begin=0.60 * math.pi, end=0.86 * math.pi, out=2.6)
    d.use(paints.glass()).tube(edge(5.7), [0.12 + 0.62 * math.sin(math.pi * i / 16) for i in range(17)], 8)


def binnacle():
    s = FOOT.facing_us("binnacle", 81)
    post(s)
    bowl(s)
    stood(s)
    dial()
