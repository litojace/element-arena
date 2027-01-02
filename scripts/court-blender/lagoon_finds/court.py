"""What lies on Crabalot's four sand hills: one little scene for each, and
what the sea left beside it, on a strip of their own dry sand."""
import courtkit  # noqa: F401
import numpy as np
from noise import rgb

from raid_lagoon.court import LIGHT  # noqa: F401

from . import palette as C
from . import plants, shells, toys, wood
from .place import Spot, heap


def dune_grass(spot):
    heap(spot, "grass-foot", 0, 0, 30, 19, 7, 2)
    plants.grass(spot, "dune", -3, 2, 42, 46, 60, 21, heads=5)
    shells.conch(spot, 20, -14, 32, -0.45)
    heap(spot, "conch-foot", 15, -20, 13, 6, 4.2, 6)


def tuft(spot):
    heap(spot, "tuft-foot", -3, 0, 15, 9, 3.5, 4)
    plants.grass(spot, "tuft", -3, 1, 20, 25, 24, 5, heads=1)
    plants.pebbles(spot, ((11, -7, 4.4), (17, -3, 2.8), (6, -11, 2.4)), 3)


def driftwood(spot):
    heap(spot, "log-foot", -28, 1, 17, 10, 6, 5)
    heap(spot, "log-tip", 33, 0, 14, 9, 4, 9)
    wood.driftwood(spot)
    wood.crab(spot, 7, -9, 13)


def float_(spot):
    heap(spot, "float-foot", 2, 0, 20, 14, 3, 7)
    wood.rope_and_float(spot)


def bucket(spot):
    toys.bucket(spot)
    toys.spade(spot, 14, 22)


def scallop(spot):
    shells.scallop(spot, 0, 0, 46, 0.98)
    heap(spot, "scallop-foot", 0, -4, 25, 11, 6.5, 12)
    plants.pebbles(spot, ((20, -10, 3.8), (25, -6, 2.5), (-21, -10, 2.8)), 8)


def starfish(spot):
    plants.weed(spot, -23, -16, 36, 6)
    shells.starfish(spot, 2, 7, 17, 0.3)
    plants.pebbles(spot, ((24, 0, 3.2), (28, -4, 2.2)), 11)


# By the game's own names (lagoon/find-rooms.ts).
MADE = dict(duneGrass=dune_grass, tuft=tuft, driftwood=driftwood, float=float_, sandcastle=toys.castle, bucket=bucket, scallop=scallop, starfish=starfish)


def lie(x, y, layout, dressed):
    """Flat dry sand: what stands on it throws its shade here."""
    return np.zeros_like(x), np.broadcast_to(rgb(C.SAND), (*x.shape, 3))


def stand_round(layout, part):
    if part == "finds":
        for name, at in layout["finds"].items():
            MADE[name](Spot(at))


def cover(layout):
    return []
