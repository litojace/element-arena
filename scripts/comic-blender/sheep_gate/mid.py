"""The sheep gate near us: the lane the cast walks, nibbled meadow, a dry
stone wall with a field gate in it behind them, an oak to the left of it, and
a road from the gate to the mountains (sheep_road looks down it, the gate
open).

The sheep are not here: they are of the cast (story/comic/cast/sheep.ts),
since they look up, sing and turn their heads.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import LITTLE, THING
from vale import props

from noise import smooth

from meadow_ground import Meadow
from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow, under_the_cast
from trails_end import things
from trails_end.ground import END

from .views import PANEL

CAST = (1000, 2540)
GATE = (2010, 2330)  # its two posts, across
WALL = 11.2          # how far away
OAK = (1010, 15.2)
HUNG = 0.26          # it hangs before the wall: it opens past its end
GATE_X = float(PANEL.spot(sum(GATE) / 2, WALL)[0])


def road(y):
    """The middle of the road from the gate: straight through it, then winding."""
    on = np.maximum(y - 21.0, 0)
    return GATE_X - 0.10 * np.sin(on * 1.1) - 2.6 * np.sin(on * 0.13) * smooth(0, 9, on)


def off_the_lane(x, y):
    """A cart's width of bare earth, and the road from it through the gate."""
    lane = np.abs(y - 7.3 - 0.22 * np.sin(x * 0.7 + 0.4)) - 1.0
    way = np.maximum(np.abs(x - road(y)) - 0.40, 7.3 - y)
    return np.minimum(lane, way)


GROUND = Meadow(off_the_lane, level=12.5, seed=11, ragged=1.6)


def wall_line(p, u0, u1, n):
    """Along the lane, a little unsure of itself as such walls are."""
    return [p.at(u0 + (u1 - u0) * i / n, WALL + 0.09 * math.sin(i * 0.9 + u0)) for i in range(n + 1)]


def build_up(p, ajar):
    """The wall, and the gate its leaf turned `ajar` radians on its left post:
    away from us, or toward us under nothing."""
    for i, (u0, u1, n) in enumerate(((-250, GATE[0], 20), (GATE[1], 3850, 15))):
        kit.stand(things.wall(f"gate-wall-{i}", wall_line(p, u0, u1, n), 0.42, size=0.15, seed=i + 3), (0, 0, 0), index=THING)
    a, b = p.at(GATE[0], WALL), p.at(GATE[1], WALL)
    wide, shut = math.dist(a[:2], b[:2]) - 0.04, math.atan2(b[1] - a[1], b[0] - a[0])

    def hang(part, turned):
        """Half of the gate's width from its left post, which it turns on."""
        x, y = a[0] + 0.02 * math.cos(shut), a[1] - HUNG + 0.02 * math.sin(shut)
        half, way = wide / 2, shut + turned
        kit.stand(part, (x + half * math.cos(way), y + half * math.sin(way), (a[2] + b[2]) / 2), 1.0, way, THING)

    hang(things.field_gate(wide, leaf=False), 0)
    hang(things.field_gate(wide, posts=False), ajar)


def plant(p, ajar):
    """What grows and lies there; no rock where the open gate went."""
    r = p.r
    p.stand(things.oak, 4, *OAK, 0.86, 0.6)
    pines = ((160, 17.0, 1.1), (430, 20.0, 1.15), (3230, 18.0, 1.1), (3480, 15.5, 1.15))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, i * 1.1, sink=0.02)
    small_woods(p, [(OAK[0], 300)] + [(u, pine_half(PANEL, a, k)) for u, a, k in pines], CAST)
    for i, (u, away, k) in enumerate(((1480, 12.6, 0.7), (2620, 12.4, 0.8), (3010, 12.8, 0.9), (620, 12.3, 0.9), (1720, 27, 1.4), (2200, 33, 1.7))):
        p.stand(props.bush, i % 3 + 1, u, away, k, i * 1.4)
    rocks = ((1905, 10.7, 0.34), (2450, 10.6, 0.40), (1180, 10.5, 0.46), (2890, 5.2, 0.34), (600, 5.3, 0.36))
    for i, (u, away, k) in enumerate(rocks):
        if i or not ajar:
            p.stand(props.rock, i % 5 + 1, u, away, k, i * 0.8)
    for i in range(230):  # flowers in drifts
        if i % 9 == 0:
            cu, ca = float(r.uniform(0, 3600)), float(r.choice((r.uniform(4.9, 5.4), r.uniform(9.6, 10.9), r.uniform(12, 17))))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.22))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or under_the_cast(u, away) or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.6)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=320):
    r = np.random.default_rng(47)
    for _ in range(many):
        yield float(r.uniform(0, 3600)), float(r.choice((6.3, 8.3)) + r.normal(0, 0.35))


def build(camera, look_only=False, ajar=0.0):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    sow(camera, GROUND, count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    build_up(p, ajar)
    plant(p, ajar)
    model.sun()
    model.sky()
    return camera
