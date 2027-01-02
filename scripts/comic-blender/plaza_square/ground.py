"""What lies underfoot: the Plaza's limestone in rings round the fountain, its
kerb, the cobbled path north between the houses, and the lawn."""
import numpy as np
from kinds import PAVING
from noise import mix, rgb, smooth

import cobbles
import standing
import world_noise as wn

from . import borrowed, dig
from .borrowed import SIZE
from .views import PANEL

from plaza import palette as P
from plaza import square as paving

F = np.float32
ROUND = 396                        # px, the square's radius there
EDGE = (ROUND + 11) / 100 * SIZE   # where the lawn begins
PATH = 0.38                        # half the path's width
FAR = 60.0


class Lie:
    """`hollow(x, y)`: how far each point lies outside a pond dug in the lawn."""

    def __init__(self, x, y, hollow=None):
        self.x, self.y = np.asarray(x, F), np.asarray(y, F)
        n = lambda size, seed, octaves=3: wn.at(self.x, self.y, size, seed, octaves)
        self.wide, self.mid, self.fine = n(2.9, 731), n(0.85, 732), n(0.22, 733)
        ragged = (self.mid - 0.5) * 0.10 + (self.fine - 0.5) * 0.08
        path = np.where(self.y > 0, np.abs(self.x) - PATH - ragged, 9.0)
        self.gap = np.minimum(np.hypot(self.x, self.y) - EDGE, path)   # how far out on the lawn
        self.dug = hollow(self.x, self.y) if hollow else np.full_like(self.x, 9.0)


class Lawn:
    def __init__(self, hollow=None):
        self.hollow = hollow

    def Lie(self, x, y):  # noqa: N802 (a ground's noise goes by this name)
        return Lie(x, y, self.hollow)

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        return ((k.wide - 0.5) * 0.05 + (k.mid - 0.5) * 0.02) * smooth(0.05, 0.9, k.gap) - 0.045 * smooth(0.0, -0.05, k.gap) - 0.14 * smooth(0.02, -0.03, k.dug)

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        c = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.42, 0.68, k.wide * 0.6 + k.mid * 0.4) * 0.75)
        c = mix(c, rgb(P.GRASS_DEEP), smooth(0.55, 0.34, k.wide * 0.35 + k.mid * 0.65) * 0.85)
        c = c * (0.86 + 0.24 * k.fine)[..., None]
        c = mix(c, rgb(P.SOIL), smooth(0.05, 0.0, np.minimum(k.gap, k.dug)) * 0.7)
        return np.clip(c, 0, 1).astype(F), smooth(0.02, 0.0, np.minimum(k.gap, k.dug))

    def grass(self, x, y, k):
        """Trimmed along the kerb, short where feet stand, longer behind."""
        return (k.gap > 0.02) & (k.gap < 0.14), (0.30 + 0.45 * smooth(1.0, 3.5, k.y)) * (0.5 + 0.5 * smooth(0.0, 0.3, k.gap))


def stones(hollow=None):
    sq = paving.Square(dict(x=0, y=0, rx=ROUND, ry=ROUND * 0.65))
    lay = lambda: (paving.bed(sq), paving.pavers(sq, np.random.default_rng(21)), paving.medallions(sq))
    laid = borrowed.move(borrowed.made_by(lay), (0, 0, -0.012))
    if hollow:
        dig.into(laid, hollow)


def path():
    on = lambda x, y: abs(x) < PATH and np.hypot(x, y) > EDGE + 0.04
    cobbles.street("path-north", P.COBBLES, (P.SAND_DEEP, P.SAND), on, (-PATH, PATH, 2.2, 16.0), size=0.17, seed=8, index=PAVING, joints=False)


def lay(look_only=False, hollow=None):
    lawn = Lawn(hollow)
    standing.lay_ground(PANEL, (2.0, FAR), lawn)
    stones(hollow)
    path()
    standing.sow(PANEL, lawn, count=60_000 if look_only else 420_000, near=2.1, reach=26.0)
