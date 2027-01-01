"""The castle: towers turned out of a bucket, walls patted flat between them,
battlements on both, and shells pressed in for windows."""
import math

import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan


def tower(s, x, front, wide, high, teeth):
    """A bucket's shape, a little narrower at its foot's ring than at its base."""
    r, y = wide / 2, front - wide / 2 * 0.65
    s.use(P.dry())
    s.round(x, y, ((r * 1.10, 0), (r * 1.08, high * 0.10), (r, high * 0.13), (r * 0.90, high * 0.80), (r * 1.02, high * 0.84), (r * 1.02, high), (0, high)), 44)
    for k in range(teeth):
        a = math.tau * (k + 0.5) / teeth
        px, py = x + r * 0.86 * math.cos(a), y + r * 0.86 * 0.65 * math.sin(a)
        half = math.pi * r * 0.86 / teeth * 0.58
        s.block(px - half, px + half, py - half * 0.5, py + half * 0.5, high - 1, high + 11, 0.03)


def wall(s):
    w = plan.WALL
    s.use(P.dry())
    s.block(-40, 1640, w["back"], w["front"], 0, w["high"], 0.04)
    step = w["merlon"] + w["gap"]
    for k in range(int(1680 / step)):
        x = -40 + k * step
        s.block(x, x + w["merlon"], w["front"] - 15, w["front"], w["high"] - 1, w["high"] + w["tooth"], 0.03)


def shell(s, x, front, up, wide):
    """A fan of a shell pressed into a wall that faces us."""
    s.use(P.shell())
    foot = at(x, front + 1, up)
    for k in range(7):
        a = math.radians(-66 + 22 * k)
        tip = at(x + wide * math.sin(a), front + 2, up + wide * math.cos(a))
        s.tube([foot, tip], [0.01, wide / 100 * 0.20], 8)
    s.ball(foot, wide / 100 * 0.22)


def windows(s):
    for x, front, wide, high, _ in plan.TOWERS[:5]:
        shell(s, x, front + 1, high * 0.40, wide * 0.20)
    ends = [t[0] for t in plan.TOWERS[:5]]
    for a, b in zip(ends, ends[1:]):
        many = round((b - a) / 130)
        for k in range(1, many):
            shell(s, a + (b - a) * k / many, plan.WALL["front"], 11, 13)


def sides(s):
    """Two low walls patted smooth, a small tower out of the bucket now and then."""
    w, small = plan.SIDE, plan.TURRET
    s.use(P.dry())
    for a in (-w["out"] - w["wide"], 1600 + w["out"]):
        s.block(a, a + w["wide"], -20, 950, 0, w["high"], 0.09)
        for front in plan.TURRETS:
            tower(s, a + w["wide"] / 2, front, small["wide"], small["high"], small["teeth"])


def flag(s):
    """His green one, on the tallest tower."""
    x, front, wide, high, _ = plan.KEEP[-1]
    y = front - wide / 2 * 0.65
    s.use(P.wood())
    s.rod([(x, y, high - 4), (x, y, high + 46)], 2)
    s.use(P.flag())
    s.solid([(x + 2, y + 1, high + 24), (x + 34, y + 1, high + 30), (x + 36, y + 1, high + 44), (x + 2, y + 1, high + 45)],
            [(x + 2, y - 1, high + 24), (x + 34, y - 1, high + 30), (x + 36, y - 1, high + 44), (x + 2, y - 1, high + 45)])


def build():
    s = Built("castle")
    wall(s)
    for t in (*plan.KEEP, *plan.TOWERS):
        tower(s, *t)
    windows(s)
    sides(s)
    flag(s)
    s.done()
