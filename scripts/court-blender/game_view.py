"""The game's camera and sun in Blender, so that a court is modeled in the
game's own numbers (docs/world-art-perspective.md).

A place is given in the game's px: x across, y down the ground, and `up`, how
many px higher a point is drawn than its spot on the ground. The ground is
squashed by GROUND_Y and drawn one to one, so 100 px across are one Blender
unit, 65 px down the ground are one, and 76 px up are one.
"""
import math

import courtkit  # noqa: F401
import numpy as np
from camera import UNIT, Camera

# packages/shared/src/world-art.ts, WORLD_ART: tests/unit/court-modeled.test.ts
# holds the two together.
GROUND_Y = 0.65
SUN_X, SUN_Y = 0.42, 0.08

VIEW = Camera(math.asin(GROUND_Y), 0.0)
DOWN = UNIT * VIEW.sin   # px down the ground to a unit
UP = UNIT * VIEW.cos     # px of drawn height to a unit


def place(x, y, up=0.0):
    """Game px to Blender units."""
    return np.asarray(x) / UNIT, -np.asarray(y) / DOWN, np.asarray(up) / UP


# Which way the light travels: a thing one px high throws its shadow SUN_X
# right and SUN_Y down.
SUN_WAY = (SUN_X / UNIT, -SUN_Y / DOWN, -1 / UP)
