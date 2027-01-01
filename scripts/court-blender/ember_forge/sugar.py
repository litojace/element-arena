"""Flour on the stone: a soft dusting along the margins. No shapes in it: a
heart on the floor of a fight reads as health to pick up."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P

# Where flour was spilled (px), and how far each patch reaches.
SPILLS = (196, 180, 120), (1420, 742, 130), (1330, 120, 90), (262, 800, 100), (1510, 430, 84), (70, 470, 80), (690, 820, 70), (950, 92, 66)


def dusted(x, y, colour, noise):
    fine, soft = noise(x, y, 13, 60, 4), noise(x, y, 70, 61, 4)
    powder = np.zeros_like(x)
    for a, b, r in SPILLS:
        out = np.hypot(x - a, (y - b) / 0.65) / r
        powder = np.maximum(powder, smooth(1.0, 0.1, out + (soft - 0.5) * 1.5) * (0.35 + 0.65 * smooth(0.35, 0.65, fine)))
    return mix(colour, rgb(P.FLOUR), 0.62 * powder)
