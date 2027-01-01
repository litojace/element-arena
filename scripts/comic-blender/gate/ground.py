"""The forecourt: packed sand, worn pale toward the gate, grass creeping in
from both sides."""
import trailkit  # noqa: F401
import numpy as np

from meadow_ground import Meadow

from .plan import ARCH_X, WALL


def off_the_sand(x, y):
    # as wide as the frame shows from 0.19 to 0.83 of it, whatever the distance
    unit = np.asarray(x) / np.maximum(y, 1) * 2900
    west, east = -1130 + 12 * (y - 8), 1210 - 6 * (y - 8)
    return np.maximum(west - unit, unit - east) / 2900 * y


GROUND = Meadow(off_the_sand, level=60.0, hills=0.0, seed=9, ragged=1.8)
FOREGROUND = (3.6, WALL + 1.0)
GATE_WAY = ARCH_X
