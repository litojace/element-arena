"""The floor people fight on: long strips of copper plate with low folded seams,
laid flat and straight, in nearly one tone. Nothing on it stands up."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import plan

F = np.float32
SQUASH = 0.65


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def noise(x, y, wide, seed, octaves=3):
    return wn.at(x, y / SQUASH, wide, 5300 + seed, octaves)


def plates(x, y):
    """Px to the strip's folded seam, px to the plate's flat joint, and which plate."""
    i = np.floor(x / plan.STRIP)
    long = plan.PLATE * SQUASH
    v = y + long * roll(i, 0, 2)
    j = np.floor(v / long)
    a, b = x - i * plan.STRIP, v - j * long
    return np.minimum(a, plan.STRIP - a), np.minimum(b, long - b), i, j


def tops(x, y):
    fold, joint, i, j = plates(x, y)
    broad, mid, fine = noise(x, y, 420, 1), noise(x, y, 80, 2), noise(x, y, 8, 3)
    colour = np.stack([rgb(c) for c in P.FLOOR]).astype(F)[(roll(i, j, 5) * 2.999).astype(int)]
    shade = 1 + 0.07 * (broad - 0.5) + 0.10 * (mid - 0.5) + 0.05 * (fine - 0.5) + 0.05 * (roll(i, j, 7) - 0.5)
    colour = mix(colour * shade[..., None], rgb(P.BARE), 0.08 * smooth(0.60, 0.80, broad))
    colour = mix(colour, rgb(P.SEAM), np.maximum(0.55 * smooth(5.5, 4.0, fold) * smooth(1.5, 3.0, fold), 0.5 * smooth(1.8, 0.4, joint)))
    # Old green has crept out of the folds, most toward the floor's rim.
    rim = smooth(260, 40, np.minimum.reduce([x, 1600 - x, y, 900 - y]))
    crept = smooth(16, 3, fold) * smooth(0.45, 0.75, noise(x, y, 60, 4)) * (0.25 + 0.75 * rim)
    colour = mix(colour, rgb(P.VERDIGRIS), 0.16 * crept)
    return 2.2 * smooth(4.0, 2.0, fold) - 0.9 * smooth(2.0, 0.4, joint), colour


def lie(x, y, layout, dressed):
    up, colour = tops(x, y)
    far = smooth(0, 3, np.maximum.reduce([-x, x - 1600, -y, y - 900]))
    return (up * (1 - far) + plan.BELOW * far).astype(F), mix(colour, rgb(P.DEEP), far).astype(F)
