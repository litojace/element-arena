"""The Reed Marsh near us: a path of firm sand, reeds to both sides, and on
the right a hollow the tide has filled, four potted seedlings standing in it
(backdrops/shallows-ground.ts names where each thing's foot is)."""
import trailkit  # noqa: F401
import numpy as np

from shallows_dusk import HORIZON, WATER, dusk
from shallows_wreck.things import strewn
from standing import Place, lay_ground, pebbles
from tidal_flats import LEVEL, Flats

from . import plants
from .views import PANEL

# Across, the row its foot shows on, how tall it shows (the picture's units).
REEDS = ((144, 684, 330), (468, 744, 440), (810, 674, 310), (1044, 608, 130), (1350, 592, 62), (2160, 594, 72),
         (2520, 612, 170), (2835, 656, 310), (3172, 744, 430), (3492, 694, 310))
# Across, the row the water stands round it on, how tall it shows.
POTS = ((2308, 696, 130), (2621, 696, 142), (2204, 768, 168), (2520, 774, 178))
SUNK = 0.13  # how much of a pot is under water


def hollow():
    x, y = PANEL.spot(2394, PANEL.away_at(738))
    return ((x, y - 0.15, 1.45, 2.6, -0.26), (x + 0.42, y + 1.9, 1.40, 2.4, -0.30))


GROUND = Flats(firm=(5.0, 8.7), heaps=hollow(), pools=0.62, seed=3, sea=WATER, horizon=HORIZON)


def plant(p):
    for i, (u, row, tall) in enumerate(REEDS):
        away = PANEL.away_at(row)
        p.stand(plants.reeds, i, u, away, tall * away / PANEL.focal, (0.0, 0.7, -0.5, 0.3)[i % 4], sink=0.02)


def set_out(p):
    """The pots stand level in the water, whatever the bed under them does."""
    for i, (u, row, tall) in enumerate(POTS):
        away = PANEL.away_at(row, LEVEL)
        size = tall * away / PANEL.focal
        bed = p.at(u, away)[2]
        p.stand(plants.potted, i, u, away, size, 0.0, sink=bed - (LEVEL - SUNK * size))


def tide_left(p):
    r = np.random.default_rng(46)
    spots = []
    while len(spots) < 34:
        u, away = float(r.uniform(20, 3580)), float(9.0 + 12 * r.random() ** 1.6)
        if p.at(u, away)[2] < LEVEL + 0.02 or any(abs(u - v) < 150 for v, *_ in REEDS):
            continue
        spots.append((u, away, float(r.uniform(0.5, 0.8))))
    strewn(p, spots)


def grit(many=170):
    r = np.random.default_rng(38)
    for _ in range(many):
        u, away = float(r.uniform(-50, 3650)), float(5.2 + 9 * r.random() ** 1.6)
        if not (1950 < u < 2850 and away < 11):
            yield u, away


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, 48.0), GROUND)
    pebbles(p, grit(), colour="#a89a8c", light="#d9cbb4")
    plant(p)
    set_out(p)
    tide_left(p)
    GROUND.pour(camera, (3.6, 70.0))
    dusk()
    return camera
