"""The Conductor Ring as the town sees it, high over its roofs: a plated drum
in two tiers, the stair (dark until the story lights it), the deck in its
copper pipe, and four great coils. The deck rises a little toward its back, so
that the copper ring let into it shows from below."""
import math

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape

from . import coils

HALF, DEEP, TALL = 5.0, 5.2, 3.5           # its deck: half its width, how deep, how high its near edge stands
RISE, IN = 1.05, 0.90                      # how much higher its back is, and how much narrower
FRONT = -DEEP / 2
COILS = ((-4.45, -2.25, 1.55), (4.45, -2.25, 1.55), (-3.35, 2.2, 1.30), (3.35, 2.2, 1.30))      # across, away, size
THICK = 1.7


def deck(y):
    """How high the deck is there, and half how wide."""
    t = (y - FRONT) / DEEP
    return TALL + RISE * t, HALF * (1 + (IN - 1) * t)


def slope(s, x0, x1, y, z0, z1, stuff):
    """A plate of the wall that leans back a little."""
    s.use(stuff).sheet([[(x0, y - 0.5, z0), (x1, y - 0.5, z0)], [(x0, y, z1), (x1, y, z1)]], smooth=False, both=True)


def walls(s, live, n=14):
    for tier, (z0, z1, wide) in enumerate(((-1.4, TALL * 0.50, 0.9), (TALL * 0.50, TALL, 0.25))):
        y, half = FRONT - 0.8 * (1 - tier), HALF + wide
        for i in range(n):
            a, b = (-half + 2 * half * (i + k) / n for k in (0, 1))
            slope(s, a + 0.03, b - 0.03, y, z0, z1, P.steel(s.rnd.choice((0, 2))))
        s.use(P.steel(1)).box((0, y + 0.15, z1), (2 * half + 0.2, 0.6, 0.13), 0.02)
        P.hazard(s, -half, half, y - 0.16, z1 - 0.30, 0.18, 0.5)
        if live:
            for i in range(12):
                x = (i - 5.5) * half / 6
                if abs(x) > 0.75:
                    s.use(P.lit(P.BULB, 1.05)).ball((x, y - 0.24, z1 - 0.74), 0.08, n=2)


def top(s):
    """The deck, a sliver of it, with the copper ring and its pipe round it."""
    back = -FRONT
    (z0, w0), (z1, w1) = deck(FRONT), deck(back)
    s.use(P.steel(1)).sheet([[(-w0, FRONT, z0 + 0.07), (w0, FRONT, z0 + 0.07)], [(-w1, back, z1 + 0.07), (w1, back, z1 + 0.07)]], smooth=False, both=True)
    for r, thick in ((0.74, 0.10), (0.60, 0.055)):
        ring = [(HALF * r * math.cos(a), DEEP / 2 * r * 1.05 * math.sin(a)) for a in (math.tau * i / 64 for i in range(65))]
        s.use(P.lit("#f0a05c", 0.22)).tube([(x, y, deck(y)[0] + 0.10) for x, y in ring], thick, 6, about=(0, 0, 1))
    for y, up in ((FRONT + 0.06, 0.34), (back - 0.06, 0.34)):
        z, half = deck(y)
        s.use(P.copper_wire()).tube([(-half, y, z + up), (0, y, z + up), (half, y, z + up)], 0.085, 8)
        for i in range(9):
            s.use(P.iron()).box((-half + half / 4 * i, y, z + up / 2), (0.10, 0.10, up), 0.01)


def stair(s, climbed, steps=15):
    for i in range(steps):
        z, rise = -0.6 + (TALL + 0.6) * i / steps, (TALL + 0.6) / steps
        y = FRONT - 1.8 + 1.5 * i / steps
        s.use(P.lit("#e8963c", 0.35) if climbed else P.steel(2)).box((0, y + 0.10, z - rise / 2), (1.15, 0.5, rise), 0)      # its riser
        s.use(P.lit("#ffd890", 0.55) if climbed else P.steel(1)).box((0, y, z), (1.15, 0.5, 0.10), 0.01)
    for side in (-1, 1):
        s.use(P.copper_wire()).tube([(side * 0.68, FRONT - 1.9, -0.3), (side * 0.68, FRONT - 0.3, TALL + 0.34)], 0.07, 6)


def build_ring(live, climbed):
    s = Shape("ring-afar", 6)
    walls(s, live)
    top(s)
    stair(s, climbed)
    return s.mesh()


def stand(camera, unit, row, wide, away, live=True, climbed=False):
    """`row`: its deck's near edge; `wide`: how wide the deck shows;
    `climbed`: the stair's lights are on, as they stay once the story has been
    up it."""
    k = wide * away / camera.focal / (2 * HALF)
    x, y = camera.spot(unit, away)
    z = camera.eye + (camera.horizon - row) * away / camera.focal - TALL * k
    kit.stand(build_ring(live, climbed), (x, y, z), k, index=THING)
    for i, (sx, sy, size) in enumerate(COILS):
        at = (x + sx * k, y + sy * k, z + (deck(sy)[0] + 0.06) * k)
        coils.stand(1 + i, at, size * k, live, reach=0.80 * size * k, many=5, wide=THICK)
