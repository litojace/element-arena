"""The seven Keepers' colors hung in a night sky: curtains of light that flow
in from both sides toward one place, each fading out before it gets there, so
no two of them ever quite meet. Laid over a painted sky (an `air.py`'s BANDS).
"""
from dataclasses import dataclass

import cv2
import numpy as np

import trailkit  # noqa: F401
from noise import mix, rgb, smooth

F = np.float32
SEED = 211


@dataclass(frozen=True)
class Band:
    """From where to where across (parts of the width) and up (rows), how far
    it sways, how many times, from where in its sway, how tall its light hangs."""
    colour: str
    x: tuple
    y: tuple
    sway: float
    waves: float
    phase: float
    tall: float


def along(layer, seed, size):
    """A wandering line across the picture, -1 to 1."""
    return (layer.cloudy(size, seed, 3)[:1] - 0.5) * 2


def shine(layer, band, seed, rows, part):
    """How brightly a band shines, 0 to 1."""
    k = (part - band.x[0]) / (band.x[1] - band.x[0])
    foot = band.y[0] + (band.y[1] - band.y[0]) * smooth(0, 1, k) + np.sin(k * band.waves * 2 * np.pi + band.phase) * band.sway + along(layer, seed, 190) * 17
    up = foot - rows
    # its foot is its clearest line; it thins upward in soft rays
    fine, broad = along(layer, seed + 1, 15), along(layer, seed + 2, 60)
    ray = np.clip(0.85 + 0.55 * fine + 0.55 * broad, 0.25, 1.9)
    hangs = np.where(up < 0, np.exp(-((up / 9) ** 2)), np.exp(-np.clip(up, 0, None) / (band.tall * ray)))
    ends = smooth(0, 0.4, k) * smooth(1, 0.5, k) * ((k > 0) & (k < 1))
    return (hangs * ends * (0.80 + 0.20 * np.clip(fine, -1, 1))).astype(F)


def hang(layer, img, bands):
    left, _, top, _ = layer.meta["window"]
    rows = np.arange(layer.shape[0], dtype=F)[:, None] / layer.scale + top
    part = (np.arange(layer.shape[1], dtype=F)[None] / layer.scale + left) / 3600
    whole, colour = np.zeros(layer.shape, F), np.zeros((*layer.shape, 3), F)
    for i, band in enumerate(bands):
        a = shine(layer, band, SEED + 5 * i, rows, part)
        whole += a
        colour += a[..., None] * rgb(band.colour)
    colour = mix(colour / np.maximum(whole, 1e-4)[..., None], rgb("#e6ecff"), 0.10)
    return mix(img, colour, cv2.GaussianBlur(0.74 * (1 - np.exp(-whole * 1.3)), (0, 0), 1.2 * layer.scale))
