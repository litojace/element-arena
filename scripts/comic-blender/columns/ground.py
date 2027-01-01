"""The ground among the Old Columns: level meadow, a paved way worn through
its middle toward the Coliseum, grown over further on."""
import trailkit  # noqa: F401
import numpy as np
from noise import smooth

import world_noise as wn
from meadow_ground import Meadow

HALF, BACK = 1.75, 20.0  # the way's half width, and where the grass has it all


def way_x(y):
    return 0.05 * np.asarray(y) + 0.12 * np.sin(np.asarray(y) * 0.7)


def off_the_way(x, y):
    grown_over = smooth(0.58, 0.68, wn.at(x, y, 0.9, 61, 4)) * 2.2
    return np.abs(x - way_x(y)) - HALF * smooth(BACK, 9.0, y) + grown_over


GROUND = Meadow(off_the_way, level=13.0, seed=3, ragged=1.6)
