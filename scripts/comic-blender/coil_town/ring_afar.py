"""The Conductor Ring as the town sees it over its roofs: a plated drum on its
rise, the stair (dark until the story lights it), the deck in its copper pipe,
a great coil at each corner, alive."""
import math

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape

from . import coils

HALF, DEEP, TALL = 5.0, 4.2, 3.1           # its deck: half its width, how deep, how high it stands


def slope(s, x0, x1, y, z0, z1, spread, stuff):
    """A wall that widens toward its foot."""
    s.use(stuff).sheet([[(x0 - spread, y - 0.5, z0), (x1 + spread, y - 0.5, z0)], [(x0, y, z1), (x1, y, z1)]], smooth=False, both=True)


def build_ring(live, climbed):
    s = Shape("ring-afar", 6)
    f = -DEEP / 2
    n = 14
    for tier, (z0, z1, wide) in enumerate(((-1.2, TALL * 0.52, 0.7), (TALL * 0.52, TALL, 0.2))):
        for i in range(n):
            a, b = (-HALF - wide + 2 * (HALF + wide) * (i + k) / n for k in (0, 1))
            slope(s, a + 0.03, b - 0.03, f - 0.7 * (1 - tier), z0, z1, 0, P.steel(s.rnd.choice((0, 2))))
        s.use(P.steel(1)).box((0, f - 0.7 * (1 - tier) + 0.1, z1), (2 * (HALF + wide) + 0.2, 0.5, 0.12), 0.02)
        P.hazard(s, -HALF - wide, HALF + wide, f - 0.7 * (1 - tier) - 0.06, z1 - 0.30, 0.18, 0.5)
        if live:
            for i in range(12):
                x = (i - 5.5) * (HALF + wide) / 6
                if abs(x) > 0.75:
                    s.use(P.lit(P.BULB, 1.05)).ball((x, f - 0.7 * (1 - tier) - 0.62 + 0.4 * tier, z1 - 0.72), 0.075, n=2)
    s.use(P.steel(0)).box((0, 0, TALL - 0.05), (2 * HALF, DEEP, 0.14), 0.02)
    for r, wide in ((0.80, 0.09), (0.66, 0.05)):          # the copper ring let into the deck
        s.use(P.copper()).tube([(HALF * r * math.cos(a), DEEP / 2 * r * math.sin(a), TALL + 0.05) for a in (math.tau * i / 48 for i in range(49))], wide, 6)
    for y in (f + 0.1, -f - 0.1):
        s.use(P.copper()).tube([(-HALF, y, TALL + 0.42), (0, y, TALL + 0.42), (HALF, y, TALL + 0.42)], 0.09, 8)
        for i in range(9):
            s.use(P.iron()).box((-HALF + HALF / 4 * i, y, TALL + 0.2), (0.10, 0.10, 0.44), 0.01)
    steps = 13
    for i in range(steps):
        z = -0.6 + (TALL + 0.6) * i / steps
        y, rise = f - 1.6 + 1.5 * i / steps, (TALL + 0.6) / steps
        s.use(P.lit("#e8963c", 0.35) if climbed else P.steel(2)).box((0, y + 0.10, z - rise / 2), (1.05, 0.5, rise), 0)      # its riser
        s.use(P.lit("#ffd890", 0.55) if climbed else P.steel(1)).box((0, y, z), (1.05, 0.5, 0.10), 0.01)
    for side in (-1, 1):
        s.use(P.copper()).tube([(side * 0.62, f - 1.7, -0.3), (side * 0.62, f, TALL + 0.35)], 0.06, 6)
    return s.mesh()


def stand(camera, unit, row, wide, away, live=True, climbed=False):
    """`row`: its deck's near edge; `wide`: how wide the deck shows;
    `climbed`: the stair's lights are on, as they stay once the story has been
    up it."""
    k = wide * away / camera.focal / (2 * HALF)
    x, y = camera.spot(unit, away)
    z = camera.eye + (camera.horizon - row) * away / camera.focal - TALL * k
    kit.stand(build_ring(live, climbed), (x, y, z), k, index=THING)
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        at = (x + sx * (HALF - 0.35) * k, y + sy * (DEEP / 2 - 0.3) * k, z + TALL * k)
        coils.stand(1 + i, at, 1.3 * k, live, reach=0.95 * k, many=4, power=0)
