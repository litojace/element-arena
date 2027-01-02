"""The water back over the court, round the island: its own picture is only the
water (`PART` in air.py), laid over the island's as it rises."""
from dataclasses import replace

import trailkit  # noqa: F401
import numpy as np
from noise import smooth
from shallows_dusk import IN_WATER, IN_WATER_STRONG, dusk
from standing import Place

import still_water
import world_noise as wn

from . import island, wall
from .views import PANEL

LEVEL = 0.050
SUN_ACROSS = 1505
# Rose and lilac, apart from the honey sand all round it.
ROSY = replace(IN_WATER, colours=("#7f74b4", "#b98cbc", "#e29cb4", "#f4b2a8", "#ffd8ac"))


def build(camera, look_only=False):
    ground = island.ground()

    def depth(x, y):
        return np.maximum(LEVEL - ground.heights(x, y), 0) * 1.7

    def lines(x, y):
        """Foam where it ends, thin crests, the sun's road."""
        up = LEVEL - ground.heights(x, y)
        unit, row, _ = PANEL.seen(x, y, LEVEL)
        foam = np.exp(-((np.clip(up, 0, 1) / 0.016) ** 2)) * (0.45 + 0.9 * wn.at(x / 1.8, y, 0.30, 482, 3))
        foam = np.maximum(foam, smooth(0.66, 0.72, wn.at(x / 3.2, y, 0.5, 483, 4)) * 0.38)
        road = np.exp(-(((unit - SUN_ACROSS) / (40 + 1.3 * (row - 504))) ** 2))
        glint = smooth(0.52, 0.66, wn.at(unit / 44, row / 2.6, 1.0, 484, 3))
        return np.clip(np.maximum(foam, road * glint * 0.85), 0, 1)

    island.stand(Place(PANEL, ground))
    still_water.lay(camera, (3.4, wall.FOOT + 0.02), LEVEL, depth, lines=lines, bed="#a68cb6", name="tide-back", waves=0.09, most=0.92)
    dusk()
    still_water.reflect_sky(PANEL, ROSY, IN_WATER_STRONG)
    return camera
