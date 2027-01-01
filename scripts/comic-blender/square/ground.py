"""Pillarfoot's square: paved from the houses' doors to the road out of it,
which runs off toward the Coliseum between the last two."""
import trailkit  # noqa: F401
import numpy as np
from noise import smooth

from meadow_ground import Meadow

PAVED = (4.0, 21.5)


def half(y):
    """Half the paving's width, narrowing to the road beyond the houses."""
    return np.asarray(3.55 + 0.05 * np.clip(np.asarray(y) - 8, 0, 14) - 3.4 * smooth(19.5, 24.0, np.asarray(y)))


def road_x(y):
    return 0.045 * np.clip(np.asarray(y) - 14, 0, None)


def off_the_paving(x, y):
    return np.abs(x - road_x(y)) - half(y)


GROUND = Meadow(off_the_paving, level=24.0, seed=6, ragged=1.1, valley=0.045)
