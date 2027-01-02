"""The yard's floor: the slate the fight is on (raid_lantern_yard/ground.py),
by night."""
from . import calligrapher  # noqa: F401
from dataclasses import dataclass

import numpy as np

from raid_lantern_yard import ground, plan

F = np.float32
WIDE, DEEP = 1600, 900
ACROSS = 0.62          # its slabs beside the fight's
NIGHT = np.array([2.02, 1.66, 1.46], F)  # the moon is violet: what it makes of green slate
# How far each of its rows is moved along: they start over past the fight's
# sides, and no joint may run through them all.
MOVED = (0, 430, -290, 610, -520)
_laid = ground.laid


def wider():
    """The fight's slabs, row by row, again and again to both sides."""
    by = lambda m, top: m * WIDE + MOVED[int(top // plan.TILE[1])]
    return [(a + by(m, top), b + by(m, top), top, foot) for m in (-2, -1, 0, 1, 2) for a, b, top, foot in _laid()]


@dataclass(frozen=True)
class Lie:
    x: np.ndarray
    y: np.ndarray
    colour: np.ndarray
    up: np.ndarray


class Slate:
    """From `near` to `far` ahead of us, whole: its front edge to its step."""

    def __init__(self, near, far):
        self.near, self.far = near, far

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        x, y = np.asarray(x, F), np.asarray(y, F)
        ground.laid = wider
        px, py = x * 100 / ACROSS + WIDE / 2, (self.far - y) / (self.far - self.near) * DEEP
        shape = np.shape(px)
        colour, up = ground.floor(np.atleast_1d(px).reshape(-1, 1), np.atleast_1d(py).reshape(-1, 1))
        return Lie(x, y, colour.reshape(*shape, 3), up.reshape(shape))

    def heights(self, x, y, lie=None):
        return ((lie or self.Lie(x, y)).up * 0.008).astype(F)

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        return np.clip(k.colour * NIGHT, 0, 1).astype(F), np.ones(k.x.shape, F)

    def grass(self, x, y, k):
        return np.zeros(np.shape(x), bool), np.zeros(np.shape(x), F)
