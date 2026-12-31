"""The Flats bare to their far edge, where the sea has drawn back
(shallows-ebb): past the boardwalk, and underfoot far out on them."""
import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from shallows import palette as P

import still_water
from shallows_light import SKY, daylight
from shallows_wreck.things import strewn
from standing import Place, lay_ground, pebbles
from tidal_flats import Flats

from .views import PANEL

SHORE = 19.5  # it ends on row 603, so that the flood covers all of it
# The tide has just gone out. What it left stands in every hollow, so high that
# the low view still sees it over its near edge; and in these, nearer or further
# than the pearls and the feet (dock-end; rows 700 to 795 stay sand): across,
# the row, half as wide, half as deep (units of Blender).
LEFT_AT = -0.006
NEAR_POOLS = ((2235, 812, 0.62, 0.32), (2900, 814, 0.80, 0.30), (3500, 810, 0.55, 0.32), (820, 822, 1.10, 0.42), (1620, 812, 0.50, 0.30), (2560, 868, 0.8, 0.26),
              (420, 706, 1.10, 0.80), (1330, 700, 1.25, 0.85), (2080, 708, 1.00, 0.90), (2560, 690, 1.20, 0.95), (3230, 706, 1.25, 0.90))


class Drained(Flats):
    """The Flats, wet round each pool the tide left."""

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        z = super().heights(x, y, k)
        for unit, row, a, b in NEAR_POOLS:
            cx, cy = PANEL.spot(unit, PANEL.away_at(row))
            d = np.hypot((k.x - cx) / a, (k.y - cy) / b) + (k.mid - 0.5) * 1.1 + (k.fine - 0.5) * 0.25
            z = z - 0.045 * smooth(1.05, 0.55, d)
        return z

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        col, short = super().colours(x, y, k)
        wet = smooth(0.020, -0.004, self.heights(x, y, k) + (k.fine - 0.5) * 0.012)
        return mix(col, rgb(P.SAND_DEEP), wet * 0.55), short


GROUND = Drained(seed=6, shore=SHORE)


def tide_left(p, many=60):
    r = np.random.default_rng(47)
    spots = []
    while len(spots) < many:
        u, away = float(r.uniform(-20, 3620)), float(9.6 + 8 * r.random() ** 1.4)
        if p.at(u, away)[2] > LEFT_AT + 0.01:
            spots.append((u, away, float(r.uniform(0.5, 0.85))))
    strewn(p, spots)


def grit(p, many=230):
    r = np.random.default_rng(39)
    for _ in range(many):
        u, away = float(r.uniform(-50, 3650)), float(5.2 + 10 * r.random() ** 1.6)
        if p.at(u, away)[2] > LEFT_AT:
            yield u, away


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, SHORE + 2), GROUND)
    pebbles(p, grit(p), colour="#a89a8c", light="#d9cbb4")
    tide_left(p)
    still_water.lay(PANEL, (3.6, SHORE), LEFT_AT, lambda x, y: LEFT_AT - GROUND.heights(x, y), body="#45a3b1", light="#ffffff", name="tide-pools", waves=0.09, most=0.72)
    daylight()
    still_water.reflect_sky(PANEL, SKY, 1.0)
    return camera
