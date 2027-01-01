"""The lie of Lily Marsh in the game's px: the meadow people fight on, the
bank behind it, the lake all round, the ponds, and where the trail runs."""
import courtkit  # noqa: F401
import numpy as np
from noise import smooth

import world_noise as wn
from game_view import place

F = np.float32
SQUASH = 0.65
WIDE, DEEP = 1600, 900
BACK = 16            # where the back bank's foot stands
VERGE = 44           # how high the bank is
SHORE = -66          # where it goes down to the lake behind
EDGE = 14            # how far past the court's sides and front the meadow goes
CORNER = 46          # how round its corners are
INSET = 9            # how far inside its banks' faces the ground sheet ends
LAKE = -24           # the lake's level
POND = -6            # a pond's
# Damp dips in the trail, crossed on planks (px across).
BOARDWALKS = (236, 372), (1226, 1352)


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(np.asarray(x, F), np.asarray(y, F) / SQUASH, wide, 700 + seed, octaves)


def wander(x, y):
    """How far the shore runs in and out (px)."""
    return (noise(x, y, 95, 1, 3) - 0.5) * 15


def outside(x, y):
    """How far past the meadow's shore a point lies (px; inside: below 0)."""
    cx, cy = WIDE / 2, (DEEP + EDGE - 400) / 2
    qx = np.abs(x - cx) - (WIDE / 2 + EDGE - CORNER)
    qy = np.abs(y - cy) - (DEEP + EDGE - cy - CORNER)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - CORNER + wander(x, y)


def verge(x, y):
    """How far up the bank behind the court a point is: 0 to 1."""
    return smooth(BACK - INSET, BACK - INSET - 3, y) * smooth(SHORE - 26, SHORE, y + (noise(x, y, 120, 2, 3) - 0.5) * 26)


def islets(x, y):
    """Mud that the reeds hold together out in the lake: 0 to 1."""
    far = np.maximum(smooth(70, 190, outside(x, y)) * (y > BACK - 40), smooth(SHORE - 60, SHORE - 120, y))
    return smooth(0.60, 0.70, noise(x, y, 260, 3, 4)) * far


def level(x, y):
    """The land's height without its small forms, in drawn px."""
    wet = outside(x, y)
    bed = LAKE - 6 - 40 * smooth(0, 130, wet) + 44 * islets(x, y)
    # The sheet drops a little inside the edge: the bank's own skin (bank.py) covers it.
    up = np.where(wet < -INSET, 0.0, bed)
    behind = LAKE - 6 - 40 * smooth(SHORE - 30, SHORE - 120, y) + 44 * islets(x, y)
    up = np.where(y < BACK - INSET, behind, up)
    return np.maximum(up, np.where(y < BACK, behind + (VERGE - behind) * verge(x, y), up)).astype(F)


def height(x, y):
    return float(level(np.array([[x]], F), np.array([[y]], F))[0, 0])


def on(x, y, up=0.0):
    """Where a thing stands on the land."""
    return tuple(float(v) for v in place(x, y, height(x, y) + up))


def afloat(x, y, up=0.0):
    """Where a thing floats on the lake."""
    return tuple(float(v) for v in place(x, y, LAKE + up))


def trail(x):
    """The worn trail's middle, weaving between the ponds."""
    return 450 + 105 * np.sin(x / 250 + 0.55) + 18 * np.sin(x / 97 + 1.3)


def on_trail(x, y):
    """How far from the trail's middle, across it (px of the picture, as if it were level)."""
    slope = 0.42 * np.cos(x / 250 + 0.55) + 0.186 * np.cos(x / 97 + 1.3)
    return (y - trail(x)) / SQUASH / np.hypot(1, slope / SQUASH)


def ponds(hazards):
    return [(h["x"], h["y"], h["radius"]) for h in hazards if h["kind"] == "pool"]


def from_pond(x, y, hazards):
    """How far a point lies past the nearest pond's edge (px; in it: below 0).
    A pond is a true circle in the game's px: it is where the rules say."""
    return np.minimum.reduce([np.hypot(x - a, y - b) - r for a, b, r in ponds(hazards)] or [np.full(np.shape(x), 999.0, F)])
