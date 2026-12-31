"""The ice that mends the road: a slab of it in each gap, running over the
broken edges and down the wall in front (shallows-road-ice)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING

from causeway import FAR, NEAR
from ice import crack, frost, ice
from paved import stone
from shallows_dusk import dusk

from .road import GAPS

TOP, OVER = 0.022, 0.07  # how high it stands over the paving, how far it runs over it


def edge(s, x, y0, y1, out, many=11):
    """A frozen rim along the road, waving: from y0 to y1."""
    return [(x + out * (OVER + s.rnd.uniform(-0.05, 0.07)), y0 + (y1 - y0) * i / (many - 1)) for i in range(many)]


def slab(plate, white, a, b):
    """One gap's: a plate over it, its front running down to the water. (Never
    a block: this picture lies over the road's, which would no longer hide its
    sides.)"""
    r = plate.rnd
    near, far = NEAR - 0.05, FAR + 0.03
    right, left = edge(plate, b, near, far, 1), edge(plate, a, far, near, -1)
    plate.use(ice())
    stone(plate, right + left, TOP, deep=0.03, edge=0.012)
    x0, x1 = left[-1][0], right[0][0]
    across = [x0 + (x1 - x0) * i / 14 for i in range(15)]
    bulge = [near - 0.012 * math.sin(math.pi * i / 14) - r.uniform(0, 0.012) for i in range(15)]
    down = (TOP - 0.004, TOP - 0.03, -0.16, -0.30)
    plate.sheet([[(x + (a - x0) * 0.5 * k / 3 * (1 - i / 14) * 2 - (x1 - b) * 0.5 * k / 3 * (i / 14) * 2, y - 0.006 * (k == 1), z) for i, (x, y) in enumerate(zip(across, bulge))] for k, z in enumerate(down)], both=True)
    white.use(frost())
    for side in (right, left):
        for (xa, ya), (xb, yb) in zip(side, side[1:]):
            for _ in range(9):
                t = r.random()
                white.ball((xa + (xb - xa) * t + r.uniform(-0.02, 0.02), ya + (yb - ya) * t, TOP - 0.006), r.uniform(0.008, 0.018), (1.5, 1.3, 0.45), 1, 0.2)
    for _ in range(3):
        at = r.uniform(a + 0.1, b - 0.1), r.uniform(near + 0.4, far - 0.6)
        way = r.uniform(0, math.tau)
        for turn in (0.0, 2.1, 4.0):
            crack(white, at, way + turn, r.uniform(0.20, 0.40), TOP + 0.001)
    x = x0 + 0.02
    while x < x1 - 0.02:  # it froze as it ran down
        long, thick = r.uniform(0.05, 0.17), r.uniform(0.008, 0.015)
        white.lathe([(0.0, TOP - 0.012), (thick, TOP - 0.02), (thick * 0.7, TOP - long * 0.6), (0.0, TOP - long)], 8, at=(x, near - 0.026, 0))
        x += r.uniform(0.03, 0.09)


def build(camera, look_only=False):
    plate, white = kit.Shape("road-ice", 9), kit.Shape("road-ice-frost", 9)
    for a, b in GAPS:
        slab(plate, white, a, b)
    kit.stand(plate.mesh(), (0, 0, 0), index=THING)
    kit.stand(white.mesh(), (0, 0, 0), index=LITTLE)
    dusk()
    return camera
