"""A hurdle of the dash track: a striped board on two steel uprights, with
feet that point the way one runs at it, so it falls when kicked."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UP, place
from kinds import THING

from . import palette as P

STRIPES = 7


def hurdle(place_):
    """`place_["across"]` is the way from its first foot to its second (px),
    `place_["tall"]` its board's height; the first foot is at the anchor."""
    s = kit.Shape("hurdle")
    a, b = np.zeros(2), np.array(place_["across"], float)
    ground = lambda p, up=0.0: np.array([float(v) for v in place(p[0], p[1], up)])
    pa, pb = ground(a), ground(b)
    way = pb - pa
    long = float(np.linalg.norm(way))
    way /= long
    turn = math.atan2(way[1], way[0])
    run = np.array([-way[1], way[0], 0.0])
    top = place_["tall"] / UP
    steel = kit.hue("#dfe3ea", second="#b8bfcc", rough=0.35, mottle=0.06, bump=0.03, worn=0.2, vary=0)
    s.use(steel)
    for p in (pa, pb):
        inward = p + way * (0.045 if p is pa else -0.045)
        s.tube([tuple(inward + (0, 0, 0.02)), tuple(inward + (0, 0, top + 0.03))], 0.017, 8)
        s.tube([tuple(inward + run * k + (0, 0, 0.022)) for k in (-0.05, 0.10, 0.24)], 0.018, 8)
        s.box(tuple(inward + run * 0.225 + (0, 0, 0.032)), (0.058, 0.058, 0.046), 0.010, (0, 0, turn))
    mid = (pa + pb) / 2
    s.tube([tuple(pa + way * 0.045 + (0, 0, top * 0.42)), tuple(pb - way * 0.045 + (0, 0, top * 0.42))], 0.010, 6)
    colors = [kit.hue(c, mottle=0.05, bump=0.05, worn=0.15, vary=0, glow=0.08) for c in ("#ee5566", "#fdf9f2")]
    each = (long + 0.03) / STRIPES
    for i in range(STRIPES):
        at = mid + way * ((i + 0.5) * each - (long + 0.03) / 2)
        s.use(colors[i % 2]).box((at[0], at[1], top + 0.015), (each + 0.001, 0.030, 0.115), 0.004 if 0 < i < STRIPES - 1 else 0.010, (0, 0, turn))
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
