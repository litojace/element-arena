"""The water back over the court, round the island: its own picture is only the
water (`PART` in air.py), laid over the island's as it rises."""
import trailkit  # noqa: F401
import numpy as np
import water
from noise import mix, rgb, smooth
from shallows_dusk import SEA, dusk
from standing import Place

import sea
import world_noise as wn

from . import island, wall
from .views import PANEL

LEVEL = 0.050
SUN_ACROSS = 1505


def build(camera, look_only=False):
    ground = island.ground()

    def paint(x, y, unit, away):
        up = LEVEL - ground.heights(x, y)
        row = PANEL.horizon + PANEL.focal * (PANEL.eye - LEVEL) / away
        deep = 0.05 + np.clip(up, 0, 0.085) * 1.9 + 0.13 * smooth(0.36, 0.66, wn.at(x / 2.4, y, 1.4, 481, 4))
        col = water.depths(deep, SEA)
        lace = wn.at(x / 1.8, y, 0.30, 482, 3)
        foam = np.exp(-((np.clip(up, 0, 1) / 0.016) ** 2)) * (0.45 + 0.9 * lace)
        foam = np.maximum(foam, smooth(0.66, 0.72, wn.at(x / 3.2, y, 0.5, 483, 4)) * 0.38)
        road = np.exp(-(((unit - SUN_ACROSS) / (40 + 1.3 * (row - 504))) ** 2))
        glint = smooth(0.52, 0.66, wn.at(unit / 44, row / 2.6, 1.0, 484, 3))
        return mix(col, rgb("#ffd9a4"), road * (0.16 + 0.5 * glint)), np.maximum(foam, road * glint * 0.3)

    island.stand(Place(PANEL, ground))
    sea.pour(camera, (3.4, wall.FOOT + 0.02), LEVEL, paint, name="tide-back", nets=(2.2, 4.5))
    dusk()
    return camera
