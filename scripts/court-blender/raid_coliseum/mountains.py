"""The mountains behind it all: three ranges of soft folded slopes, each
further off, higher and paler than the last. The pen leaves them alone."""
import courtkit  # noqa: F401
import numpy as np
from kinds import SOFT
from noise import mix, rgb, smooth
from rock import sheet

from game_view import DOWN, UP

from . import palette as P
from .ground import noise

# Where each range stands (drawn px), how high it rises at least and at most,
# and how wide a mountain in it is.
RANGES = ((-196, 26, 78, 300), (-214, 60, 118, 420), (-232, 92, 150, 620))


def one(k, y, low, high, wide):
    x, up = np.meshgrid(np.arange(-1060, 2664, 5, np.float32), np.linspace(0, 1, 44, dtype=np.float32))
    line = lambda v, seed: noise(v, np.zeros_like(v), wide, 400 + seed + 9 * k, 4)
    crest = low + (high - low) * smooth(0.28, 0.72, line(x, 0))
    # Folds run down from the crest, bending as they go: a ridge where the
    # noise turns, a gully between.
    bent = x + 60 * (1 - up) * (line(x, 1) - 0.5)
    fold = 1 - np.abs(2 * noise(bent, 26 * up, wide * 0.24, 430 + k, 3) - 1)
    fine = noise(bent, 70 * up, wide * 0.07, 440 + k, 3) - 0.5
    z = crest * up ** 1.15
    near = 34 * (1 - up) + 26 * (fold - 0.6) * np.sin(np.pi * np.clip(up, 0, 1)) ** 0.7 + 6 * fine
    grown = smooth(0.55, 0.15, up + 0.5 * fine)
    rock = mix(rgb(P.RANGE_DARK), rgb(P.RANGE), smooth(0.35, 0.85, fold + 0.4 * fine))
    colour = mix(mix(rock, rgb(P.RANGE_LIT), 0.5 * smooth(0.75, 1.0, up)), rgb(P.RANGE_FOOT), 0.75 * grown)
    sheet(f"range-{k}", x / 100, -(y + near) / DOWN, z / UP, colour, SOFT)


def stand():
    for k, (y, low, high, wide) in enumerate(RANGES):
        one(k, y, low, high, wide)
