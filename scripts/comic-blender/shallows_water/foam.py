"""The breaker's colours and its white water, drawn on the water itself so
that they travel with it."""
import numpy as np

import trailkit  # noqa: F401
import world_noise as wn
from noise import mix, rgb, smooth

DEEP, BODY, THIN, GLOW = "#1c86a4", "#33a8b3", "#6fd6c6", "#c2f2df"
WHITE, SHADED = "#fbfffa", "#bfe6e0"


def billow(x, y, size, seed):
    """Round heaps with creases between them, 0 to 1: how white water lies."""
    n = wn.at(x, y, size, seed, 2)
    return 1 - np.abs(2 * n - 1) ** 0.8


def heaps(x, y, size, seed):
    """Big heaps with small ones on them."""
    return 0.62 * billow(x, y, size, seed) + 0.38 * billow(x, y, size * 0.45, seed + 1)
