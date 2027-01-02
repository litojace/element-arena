"""The thin water that a standing wave and a splash lie in, painted in the
picture itself like ground.py's: without it their feet end on dry ground.

Lengths are the picture's units: `x` across from the water's spot, `r` rows
down from it."""
import numpy as np

import trailkit  # noqa: F401
import world_noise as wn
from noise import smooth

from . import ground

F = np.float32
SWELL = ((-700, 700), (-62, 56))  # columns and rows of each picture
PUDDLE = ((-430, 430), (-76, 90))
# Where the swell meets the sand: (x, row) along its foot, from its curl to the end of its back.
SWELL_MEETS = ((-640, -44), (-540, -36), (-450, -24), (-300, -16), (-150, -10), (0, -7), (300, -4), (450, -7), (540, -15), (640, -26))


def grid(room, scale):
    (x0, x1), (r0, r1) = room
    x = (np.arange(round((x1 - x0) * scale), dtype=F) + 0.5) / scale + x0
    r = (np.arange(round((r1 - r0) * scale), dtype=F) + 0.5) / scale + r0
    return np.meshgrid(x, r)


def rounded_end(x, half):
    """1 in the middle, 0 at `half` from it, falling off as an ellipse does."""
    return np.sqrt(np.clip(1 - (x / half) ** 2, 0, 1))


def lobes(x, seed, high):
    return (wn.at(x, x * 0, 150, seed, 2) - 0.5) * 2 * high + (wn.at(x, x * 0, 48, seed + 1, 2) - 0.5) * 0.7 * high


def swell(scale):
    """Round the swell's foot: wider before it than where its back ends."""
    x, r = grid(SWELL, scale)
    meets = np.interp(x, *zip(*SWELL_MEETS))
    wide = rounded_end(x + 10, 672) ** 0.8
    near = meets - 12 + wide * (46 + lobes(x, 871, 11))
    far = meets - 12 - wide * 16
    return water(x, r, np.minimum(near - r, r - far) - 1)


def puddle(scale):
    """What a splash leaves on the ground all round where it stood."""
    x, r = grid(PUDDLE, scale)
    across, down = x / 405, (r - 7) / 74
    turn = np.arctan2(down, across)
    uneven = wn.at(np.cos(turn) * 100 + 300, np.sin(turn) * 100 + 300, 75, 875, 1) - 0.5
    # blunter than an ellipse: seen this flat, its ends would look like points
    from_middle = (np.abs(across) ** 2.5 + np.abs(down) ** 2.5) ** (1 / 2.5)
    return water(x, r, (0.86 + 0.26 * uneven - from_middle) * 74)


def water(x, r, deep):
    body = smooth(2, 34, deep) * 0.7
    thick = 2.2 * (0.35 + 1.2 * wn.at(x, r * 3, 60, 877, 2))
    white = np.maximum(ground.foam_edge(x, r, deep, thick), ground.lace(x, r, deep) * 0.85)
    col, hides = ground.thin_water(x, r, deep, body, white)
    return np.dstack([col, hides]).astype(F)
