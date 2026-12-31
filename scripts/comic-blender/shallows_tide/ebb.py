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
NEAR_POOLS = ((2235, 826, 0.42, 0.40), (2860, 822, 0.66, 0.44), (3480, 826, 0.54, 0.42), (820, 846, 0.95, 0.50), (1700, 838, 0.55, 0.36), (2500, 880, 0.75, 0.26),
              (2330, 664, 1.05, 0.85), (3050, 662, 1.25, 0.85))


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
    still_water.lay(PANEL, (3.6, SHORE), LEFT_AT, lambda x, y: LEFT_AT - GROUND.heights(x, y), bed="#7fd3c6", light="#ffffff", name="tide-pools", waves=0.05, most=0.86)
    daylight()
    still_water.reflect_sky(PANEL, SKY, 1.0)
    return camera
