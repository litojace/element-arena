"""The camp's ground: meadow, and the practice ring's packed sand in it."""
import trailkit  # noqa: F401
import numpy as np

from meadow_ground import Meadow

MIDDLE, WIDE, LONG = (0.0, 7.75), 2.75, 2.55


def off_the_ring(x, y):
    return (np.hypot((x - MIDDLE[0]) / WIDE, (y - MIDDLE[1]) / LONG) - 1) * LONG


GROUND = Meadow(off_the_ring, level=15.0, seed=6)
