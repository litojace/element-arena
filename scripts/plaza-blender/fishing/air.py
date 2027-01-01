"""The air over the pond: haze by how far off a thing is, and how light the far
bank's shade stays. Colors by the hour: hours.py."""
import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb

from .view import BANK

# How much of the haze lies before a thing that far away: none on the bank and
# its first trees, some on those behind them, more on the last, most on the hills.
DEPTHS = ((15.6, 0.0), (16.2, 0.03), (16.9, 0.13), (17.7, 0.17), (18.4, 0.33), (19.3, 0.42), (30, 0.60), (52, 0.76))


def hazed(img, away, haze):
    k = np.interp(away, *zip(*DEPTHS)).astype(np.float32)[..., None]
    return mix(img, rgb(haze), k), np.squeeze(k)


def lifted(img, depth, deepest):
    """The far bank's deepest shade is a dim, cool green, never black: that
    much air lies before it. What is near keeps its own dark."""
    dark = np.clip(1 - img.max(-1) / 0.34, 0, 1) * (depth > BANK * 0.8)
    return mix(img, np.float32(rgb(deepest)), dark * 0.95)
