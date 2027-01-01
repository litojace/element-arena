"""The ship's wheel on the upper deck. Tidefin's paws lie on it, the near
one on the rim, the far one on the spoke that points at him."""
import math

import numpy as np
from measure import Place

from . import paints
from .hull import HIGH
from .turning import stood

FOOT = Place(-260, 155.0, HIGH)
HUB, RIM = 25.2, 18.0    # how high its middle is, and how big round, in deck units
TURN = 0.40              # turned a little from us, toward its helmsman
FRONT = -6.0             # how far its middle stands out before the post
SPOKES = 8
AXLE = (-math.sin(TURN), -math.cos(TURN), 0)


def on(a, r, out=0.0):
    """A point of the wheel: `a` round it, `r` from its middle, `out` toward us."""
    across = r * math.cos(a)
    return (across * math.cos(TURN) - out * math.sin(TURN), FRONT + across * math.sin(TURN) - out * math.cos(TURN), HUB + r * math.sin(a))


def post(s):
    s.use(paints.wood(1)).box((0, 0, 1.4), (19, 13, 2.8), 0.7)
    s.use(paints.wood(0)).lathe([(7.6, 2.6), (7.6, 4.2), (5.6, 6.0), (4.6, 10), (5.2, 17), (6.2, 20), (6.2, 30), (5.0, 31.4)], 32)
    s.use(paints.brass()).lathe([(7.7, 4.0), (8.2, 4.7), (7.7, 5.4)], 32, close=False)
    s.lathe([(6.2, 30.0), (6.9, 30.8), (6.0, 32.2), (2.6, 34.0), (0.2, 34.4)], 32)


def handle(s, a):
    """A spoke from the hub, and the turned grip beyond the rim."""
    s.use(paints.wood(1)).tube([on(a, r) for r in (2, 5, 9, 13, RIM)], [1.0, 1.15, 1.45, 1.1, 1.1], 12)
    s.use(paints.wood(0)).tube([on(a, r) for r in (RIM + 1.6, 20.4, 22.0, 23.4, 24.0)], [1.0, 1.35, 1.65, 1.4, 0.5], 12)


def wheel():
    s = FOOT.facing_us("wheel", 9)
    post(s)
    hoop = lambda r, thick, out=0.0: s.tube([on(a, r, out) for a in np.linspace(0, math.tau + 0.09, 74)], thick, 14, about=AXLE)
    s.use(paints.wood(0))
    hoop(RIM, 2.15)
    s.use(paints.brass())
    hoop(RIM, 0.8, 1.9)
    s.use(paints.wood(1))
    hoop(12.6, 0.95)
    for i in range(SPOKES):
        handle(s, i * math.tau / SPOKES)
    s.use(paints.wood(1)).tube([on(0, 0, -5.5), on(0, 0, 1.6)], 4.6, 28)
    s.use(paints.brass()).tube([on(0, 0, 1.4), on(0, 0, 2.6)], 3.7, 28)
    s.ball(on(0, 0, 2.6), 2.5, n=4)
    stood(s)
