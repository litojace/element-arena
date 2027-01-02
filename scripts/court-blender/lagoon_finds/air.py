"""How the finds are painted over: in the arena's own air, close to us."""
import courtkit  # noqa: F401
import numpy as np

from raid_lagoon.air import AIR  # noqa: F401

WANDER = 0


def air(layer, img):
    return img, np.zeros(layer.shape, np.float32)
