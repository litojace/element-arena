"""What the years left on a zone's platform: slabs still wet, moss in the joints
toward its edge. Each in a zone's own color."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from .paving import SQUASH, edge_of, noise, roll, round_seal, stone_at, to_border


def damp(x, y, colour, wet_stone):
    """Here and there a slab is still wet: a little darker, drying from its rim."""
    rho, turn = round_seal(x, y)
    k, j, u, v, many = stone_at(rho, turn)
    rim = np.minimum(np.minimum(u - k, k + 1 - u) * 96, np.minimum(v - np.floor(v), np.floor(v) + 1 - v) * rho * 2 * np.pi / many)
    wet = (roll(k, j, 9) > 0.80) & (k >= 1) & (to_border(x, y) > 0)
    return mix(colour, rgb(wet_stone), 0.34 * wet * smooth(1, 16, rim + 26 * (noise(x, y, 46, 46, 3) - 0.5)))


def mossy(x, y, colour, moss, strong=0.30):
    """Moss along the big slabs outside the border, thickest at the corners. Under
    warm lamps a strong one turns to yellow blots."""
    corner = np.hypot(800 - np.abs(x - 800), (450 - np.abs(y - 450)) / SQUASH)
    much = smooth(470, 90, corner) * smooth(6, -8, to_border(x, y)) * smooth(20, 30, edge_of(x, y))
    return mix(colour, rgb(moss), strong * much * smooth(0.54, 0.68, noise(x, y, 34, 47, 4)))
