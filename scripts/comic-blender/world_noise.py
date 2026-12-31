"""Cloudy noise that belongs to the world, not to a picture: the same place is
the same from any camera."""
from functools import lru_cache

import cv2
import numpy as np

import trailkit  # noqa: F401
from noise import fbm

F = np.float32
SIDE, CELLS = 2048, 32  # a sheet of noise and the blobs its first layer has across


@lru_cache(maxsize=None)
def _sheet(seed, octaves):
    return fbm((SIDE, SIDE), (CELLS, CELLS), seed, octaves)


def at(x, y, size, seed, octaves=5):
    """Noise, 0 to 1, at points of the world; blobs `size` units wide."""
    sheet = _sheet(seed, octaves)
    k = SIDE / CELLS / size
    x, y = np.asarray(x, F), np.asarray(y, F)
    flat = x.reshape(-1, x.shape[-1]) if x.ndim > 1 else x.reshape(1, -1)
    up = y.reshape(flat.shape)
    out = np.empty(flat.shape, F)
    for i in range(0, flat.shape[0], 4096):  # cv2 maps no side over 32767
        for j in range(0, flat.shape[1], 16384):
            part = slice(i, i + 4096), slice(j, j + 16384)
            out[part] = cv2.remap(sheet, flat[part] * k + 517, up[part] * k + 211, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return out.reshape(x.shape)
