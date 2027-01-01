"""Its aisles' walls with their tall blind arches, and the end wall under the
glass gable."""
import math

import trailkit  # noqa: F401
import kit
from glass_town.stone import polished
from kinds import THING
from kit import Shape, hue
from promenade.props import gilt

import promenade_plan as plan

from .views import BACK, COLUMNS, NEAR, TALL, WALL

HIGH, SPRING, RISE = 1300, 620, 170
ARCHES = tuple((720 + 500 * i, 1060 + 500 * i) for i in range(4))   # from, to, along the wall
DEEP = 0.34


def marble():
    return hue("#dcc6aa", second="#ecdcc4", blocks=(1.6, 0.58, "#c2a68c", 0), mottle=0.08, worn=0.2, vary=0)


def side_wall(side):
    s = Shape("aisle", side)
    x = lambda out=0.0: side * (WALL / plan.UNIT + out)
    y, z = lambda d: plan.at(0, d)[1], lambda up: up / plan.UNIT
    def face(d0, d1, u0, u1):
        a, b = sorted((x(), x(DEEP + 0.02)))
        s.box(((a + b) / 2, (y(d0) + y(d1)) / 2, (z(u0) + z(u1)) / 2), (b - a, y(d1) - y(d0), z(u1) - z(u0)), 0.0)
    s.use(marble())
    edges = [NEAR, *[d for pair in ARCHES for d in pair], BACK]
    for d0, d1 in zip(edges[::2], edges[1::2]):
        face(d0, d1, 0, HIGH)
    n = 20
    for d0, d1 in ARCHES:
        turn = [math.pi * i / n for i in range(n + 1)]
        along, up = (lambda t: (d0 + d1) / 2 - (d1 - d0) / 2 * math.cos(t)), (lambda t: SPRING + RISE * math.sin(t))
        s.use(marble())
        for a, b in zip(turn, turn[1:]):
            p = [(x(), y(along(a)), z(up(a))), (x(), y(along(b)), z(up(b))), (x(), y(along(b)), z(HIGH)), (x(), y(along(a)), z(HIGH))]
            q = [p[0], p[1], (x(DEEP), p[1][1], p[1][2]), (x(DEEP), p[0][1], p[0][2])]
            s.add(p, [(0, 1, 2, 3)[::side]])
            s.add(q, [(0, 1, 2, 3)[::-side]])
        s.use(hue("#a07c74", second="#8a6666", mottle=0.12, worn=0, vary=0))
        s.add([(x(DEEP), y(d), z(u)) for d, u in ((d0, 0), (d1, 0), (d1, SPRING + RISE), (d0, SPRING + RISE))], [(0, 1, 2, 3)[::side]])
        s.use(polished(1)).tube([(x(-0.02), y(d0), 0.1), *[(x(-0.02), y(along(t)), z(up(t))) for t in turn], (x(-0.02), y(d1), 0.1)], 0.055, 8)
        s.box((x(-0.03), y((d0 + d1) / 2), z(SPRING + RISE) + 0.05), (0.14, 0.34, 0.24), 0.02)   # its key stone
    long, mid = y(BACK) - y(NEAR), (y(BACK) + y(NEAR)) / 2
    s.use(polished(2)).box((x(-0.02), mid, z(46)), (0.12, long, z(92)), 0.012)
    s.use(gilt()).box((x(-0.03), mid, z(94)), (0.13, long, 0.035), 0.008)
    s.box((x(-0.02), mid, z(912)), (0.10, long, 0.060), 0.012)
    s.use(polished(1)).box((x(-0.04), mid, z(944)), (0.18, long, 0.11), 0.02)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def end_wall():
    """Its top is the gable's own round, a cornice at its shoulders."""
    s = Shape("end-wall", 3)
    y, z = plan.at(0, BACK)[1], lambda up: up / plan.UNIT
    half, shoulder = (WALL + 60) / plan.UNIT, 980
    gable = [((COLUMNS + 60) / plan.UNIT * math.cos(math.pi * i / 40), z(shoulder + 560 * math.sin(math.pi * i / 40))) for i in range(41)]
    s.use(marble()).slab([(-half, 0), (half, 0), (half, z(shoulder)), *gable, (-half, z(shoulder))], y, y + 0.4)
    s.use(polished(1)).tube([(x, y - 0.02, h) for x, h in gable], 0.075, 10)
    for side in (-1, 1):
        w = half - (COLUMNS + 60) / plan.UNIT
        s.box((side * (half - w / 2), y - 0.04, z(shoulder)), (w, 0.2, 0.13), 0.02)
    s.use(polished(2)).box((0, y - 0.05, z(66)), (2 * half, 0.14, z(132)), 0.02)
    s.use(gilt()).box((0, y - 0.06, z(136)), (2 * half, 0.15, 0.04), 0.008)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).visible_shadow = False


def stand():
    for side in (-1, 1):
        side_wall(side)
    end_wall()
