"""Flour and sugar on the stone: a soft dusting along the margins, and a few
shapes sifted through a stencil, where nobody fights over them."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P

# Where flour was spilled (px), and how far each patch reaches.
SPILLS = (196, 180, 120), (1420, 742, 130), (1330, 120, 90), (262, 800, 100), (1510, 430, 84), (70, 470, 80), (690, 820, 70), (950, 92, 66)
HEARTS = (300, 452, 26), (1300, 448, 26)


def heart(u, v):
    """Below 0 inside a heart about one unit wide each way, its point toward us."""
    v = -v + 0.25
    u = np.abs(u)
    return np.hypot(u * 0.95, v - 0.72 * np.sqrt(np.clip(u, 0, None))) - 0.92


def dusted(x, y, colour, noise):
    fine, soft = noise(x, y, 13, 60, 4), noise(x, y, 70, 61, 4)
    powder = np.zeros_like(x)
    for a, b, r in SPILLS:
        out = np.hypot(x - a, (y - b) / 0.65) / r
        powder = np.maximum(powder, smooth(1.0, 0.1, out + (soft - 0.5) * 1.5) * (0.35 + 0.65 * smooth(0.35, 0.65, fine)))
    for a, b, r in HEARTS:
        shape = heart((x - a) / r, (y - b) / (0.65 * r))
        powder = np.maximum(powder * smooth(-0.05, 0.2, shape), 0.9 * smooth(0.06, -0.06, shape + (fine - 0.5) * 0.10))
    return mix(colour, rgb(P.FLOUR), 0.62 * powder)
