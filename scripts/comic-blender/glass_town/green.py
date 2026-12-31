"""What grows along the avenue: its lawns, its clipped hedges, potted palms and
the cypresses behind the houses."""
import math

import trailkit  # noqa: F401
import kit
from kinds import GRASS, GROUND, THING
from kit import Shape
from nature import hedge
from promenade import palette as P
from promenade.props import cypress

import promenade_plan as plan

from . import potted

CYPRESS_TALL = 1.28  # the kit's, at size 1


def lawns(edge=plan.EDGE, d0=520, d1=plan.END, out=30):
    y0, y1 = plan.at(0, d0)[1], plan.at(0, d1)[1]
    green = [kit.hue(c, second=t, mottle=0.18, grain=22, bump=0.6, worn=0, vary=0) for c, t in (("#79ab52", "#a2c96a"), ("#6c9f4b", "#8fba5e"))]
    s = Shape("lawn")
    x0, stripe, y, i = edge / plan.UNIT - 0.05, 2.3, y0, 0
    while y < y1:
        s.use(green[i % 2])
        for a, b in ((-out, -x0), (x0, out)):
            s.sheet([[(a, y, -0.03), (b, y, -0.03)], [(a, y + stripe, -0.03), (b, y + stripe, -0.03)]], smooth=False)
        y, i = y + stripe, i + 1
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def hedges(d0=700, d1=7600):
    inner, h = (plan.EDGE + 34) / plan.UNIT, plan.HEDGE
    deep, high = h["deep"] / plan.UNIT, h["high"] / plan.UNIT
    d = d0
    while d < d1:
        y0, y1 = plan.at(0, d)[1], plan.at(0, d + h["long"])[1]
        for side in (-1, 1):
            s = Shape("hedge", d + side)
            a, b = sorted((side * inner, side * (inner + deep)))
            hedge(s, P.HEDGE, a, b, y0, y1, high)
            kit.stand(s.mesh(), (0, 0, 0), index=THING)
        d += h["step"]


def palm(x, d, tall, seed):
    px, py, _ = plan.at(x, d)
    potted.stand((px, py, 0), tall / plan.UNIT, 0 if x < 0 else math.pi, seed)


def cypresses(spots=plan.CYPRESSES):
    for i, (x, d, tall) in enumerate(spots):
        for side in (-1, 1):
            px, py, _ = plan.at(side * x, d)
            kit.stand(cypress(False, i % 4), (px, py, 0), tall / plan.UNIT / CYPRESS_TALL, i + side, THING)
