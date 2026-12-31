"""The Flats of Pearlwater Shallows with the tide out, seen from the sand: firm
rippled sand, pools in its hollows, the sea beyond, and where a place wants it
a thin current across the picture's foot. The trail map's sand and sea
(trail-blender/shallows/ground.py), as a `ground` for standing.py.
"""
import math

import trailkit  # noqa: F401
import numpy as np
import water
from noise import mix, rgb, smooth
from shallows import palette as P

import sea
import world_noise as wn

F = np.float32
LEVEL = -0.05   # the water's own height; firm sand lies at 0


class FlatsLie:
    def __init__(self, x, y, seed):
        x, y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, k, octaves=5, flat=1.0: wn.at(x / flat + seed * 7.3, y, size, k, octaves)
        self.x, self.y = x, y
        self.bank, self.mid, self.fine = n(2.6, 401, 5, 2.6), n(0.9, 402, 4, 1.5), n(0.20, 403, 3, 1.4)
        self.wide = n(9.0, 404, 3, 1.5)


class Flats:
    """`front(x)`: how far away the near current begins (None: none).
    `shore`: how far away the open sea begins. `firm`: the strip the cast
    stands on, level and dry. `heaps`: banks of sand (x, y, half as wide, half
    as deep, how high; below 0 it is a hollow). `sea`: the water's colours by
    depth."""

    def __init__(self, front=None, shore=27.0, firm=(6.3, 8.7), heaps=(), pools=1.0, seed=0, sea=P.SEA, horizon=P.HORIZON):
        self.front, self.shore, self.firm, self.heaps, self.pools, self.seed = front, shore, firm, heaps, pools, seed
        self.sea, self.horizon = sea, horizon

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        return FlatsLie(x, y, self.seed)

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        x, y = k.x, k.y
        rough = 0.18 + 0.82 * smooth(self.firm[1], self.firm[1] + 3.0, y)
        z = rough * ((k.bank - 0.5) * 0.045 + (k.mid - 0.5) * 0.030) + 0.004
        z = z - self.pools * 0.105 * self.hollow(k) * smooth(self.firm[1] - 0.8, self.firm[1] + 0.5, y)
        out = y + (k.wide - 0.5) * 5 + (k.bank - 0.5) * 3
        z = z - 0.30 * smooth(self.shore - 2.5, self.shore + 7, out)
        if self.front:
            z = z - 0.26 * smooth(0.34, -0.75, y - self.front(x) + (k.mid - 0.5) * 0.20)
        for cx, cy, a, b, h in self.heaps:
            d = np.hypot((x - cx) / a, (y - cy) / b) + (k.mid - 0.5) * 0.35
            z = z + h * smooth(1.0, 0.1, d)
        near = smooth(24, 9, y)
        return (z + 0.0045 * near * self.ripple(k) + (k.fine - 0.5) * 0.012 * near).astype(F)

    @staticmethod
    def hollow(k):
        """Where pools lie, 0 to 1: long and low, drawn out along the shore."""
        return smooth(0.50, 0.565, wn.at(k.x / 2.1, k.y, 0.95, 405, 4) * 0.85 + k.wide * 0.15)

    @staticmethod
    def ripple(k):
        """The tide's own marks, 0 to 1: long, broken, never two alike."""
        r = 0.5 + 0.5 * np.sin(k.y * 26 + (k.mid - 0.5) * 17 + (k.bank - 0.5) * 24 + k.x * 0.7)
        return r * smooth(0.30, 0.55, k.mid * 0.5 + k.wide * 0.5)

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        grain = wn.at(k.x, k.y, 0.07, 409, 3)
        high = self.heights(k.x, k.y, k) - LEVEL + (k.mid - 0.5) * 0.03
        col = mix(rgb(P.SAND_DEEP), rgb(P.SAND_WET), smooth(-0.03, 0.012, high))
        col = mix(col, rgb(P.SAND), smooth(0.016, 0.050, high))
        col = mix(col, rgb(P.SAND_DRY), smooth(0.050, 0.095, high + (k.bank - 0.5) * 0.05))
        damp = smooth(0.40, 0.62, wn.at(k.x / 2.6, k.y, 1.5, 411, 4))  # it dries in patches
        col = mix(col, rgb(P.SAND_WET), 0.34 + damp * 0.60)
        col = mix(col, rgb(P.SAND_DEEP), smooth(0.46, 0.64, wn.at(k.x / 3.0, k.y, 0.55, 412, 4)) * 0.62)
        col = col * (0.90 + 0.12 * self.ripple(k)[..., None]) * (0.92 + 0.14 * grain[..., None])
        return np.clip(col, 0, 1).astype(F), np.ones(k.x.shape, F)

    def grass(self, x, y, k):
        return np.zeros(np.shape(x), bool), np.zeros(np.shape(x), F)

    def pour(self, camera, reach=(3.4, 75.0), spots=()):
        """The pools, the current and the sea's near edge, one level sheet.
        `spots`: what stands in it (x, y, half its width, half its depth)."""
        def paint(x, y, unit, away):
            deep = LEVEL - self.heights(x, y)
            col = water.depths(np.clip(deep, 0, 1) * 1.15, self.sea)
            col = mix(col, rgb(self.horizon), smooth(24, 70, y) * 0.35)
            lace = wn.at(x / 1.8, y, 0.34, 421, 3)
            open_ = smooth(10.5, 9.0, y) if self.front else 0  # pools have no waves
            open_ = np.maximum(open_, smooth(self.shore - 4, self.shore, y))
            edge = np.exp(-((np.clip(deep, 0, 1) / 0.020) ** 2)) * (0.45 + 0.9 * lace)
            second = np.exp(-(((deep - 0.085 - (lace - 0.5) * 0.05) / 0.012) ** 2)) * 0.55 * smooth(0.40, 0.58, lace)
            foam = np.maximum(edge, second) * open_
            streak = smooth(0.60, 0.68, wn.at(unit / 190, away * 0 + 1885 / away / 6, 1.0, 422, 3))
            return col, np.maximum(foam, streak * 0.62 * smooth(self.shore + 2, self.shore + 8, y))
        return sea.pour(camera, reach, LEVEL, paint, name="flats-water", nets=(2.2, 4.5))


def bank_at(camera, row, wobble, seed=0.0, z=LEVEL):
    """A water's edge that shows along this row, winding by `wobble` rows."""
    def front(x):
        x = np.asarray(x, F)
        turn = np.sin(x * 1.15 + seed) * 0.6 + np.sin(x * 2.7 + 1.3 + seed) * 0.3 + np.sin(x * 0.42 + 2 * seed) * 0.5
        return camera.away_at(row + wobble * turn, z)
    return front
