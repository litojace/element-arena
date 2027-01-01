"""The lantern's glow in the night's haze, brightest at its window."""
import numpy as np
from PIL import Image

MIDDLE = (500, 330)  # its window, in the picture's pixels
REACH, WARM = 300, (255, 168, 84)


def halo(size):
    w, h = size
    y, x = np.mgrid[0:h, 0:w].astype(float)
    far = np.hypot(x - MIDDLE[0], y - MIDDLE[1]) / REACH
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = WARM
    out[..., 3] = (np.clip(1 - far, 0, 1) ** 2.2 * 0.62 * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")
