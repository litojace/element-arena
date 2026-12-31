"""The Flats bare to their far edge, where the sea has drawn back
(shallows-ebb): past the boardwalk, and underfoot far out on them."""
import trailkit  # noqa: F401
import numpy as np

from shallows_light import daylight
from shallows_wreck.things import strewn
from standing import Place, lay_ground, pebbles
from tidal_flats import LEVEL, Flats

from .views import PANEL

SHORE = 19.5  # it ends on row 603, so that the flood covers all of it
GROUND = Flats(seed=6, shore=SHORE)


def tide_left(p, many=60):
    r = np.random.default_rng(47)
    spots = []
    while len(spots) < many:
        u, away = float(r.uniform(-20, 3620)), float(9.6 + 8 * r.random() ** 1.4)
        if p.at(u, away)[2] > LEVEL + 0.02:
            spots.append((u, away, float(r.uniform(0.5, 0.85))))
    strewn(p, spots)


def grit(many=230):
    r = np.random.default_rng(39)
    for _ in range(many):
        yield float(r.uniform(-50, 3650)), float(5.2 + 10 * r.random() ** 1.6)


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, SHORE + 2), GROUND)
    pebbles(p, grit(), colour="#a89a8c", light="#d9cbb4")
    tide_left(p)
    GROUND.pour(camera, (3.6, SHORE))
    daylight()
    return camera
