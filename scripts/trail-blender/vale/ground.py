"""Stonefleece Vale's near land: the ground, the road and everything that
stands along it, where the layout puts it."""
import math

import model
from camera import GROUND, UNIT
from kit import painted
from placing import place
from terrain import Terrain, stand_landmark

from . import palette as P
from .built import lay_track, raise_yard
from .coliseum import coliseum
from .dressing import dress
from .land import Vale
from .props import KINDS

# The row the near land's picture starts at: nothing of it stands higher.
TOP = 110
# How a kind may turn as it stands (radians each way): what has a front keeps it.
TURNS = {"pine": math.pi, "bush": math.pi, "scree": math.pi, "flowers": 0.6, "rock": 0.9, "cliff": 0.5,
         "column": 0.5, "brokenColumn": 0.4, "drum": 0.25, "tent": 0.35, "dummy": 0.2}
# What the layout names and built.py makes round it: a yard's own fence.
BUILT = ("fence",)
# How many shapes of a kind there are, so no two neighbors match.
SHAPES = {"pine": 5, "bush": 3, "rock": 5, "scree": 3, "flowers": 4, "tent": 2, "cliff": 3, "bannerPost": 2}


def build_between(terrain, vale):
    lay_track(terrain, vale.track)
    for i, yard in enumerate(vale.yards):
        raise_yard(terrain, yard, (P.BLUE_CLOTH, P.RED_CLOTH)[i % 2])


def furnish(terrain, vale, layout):
    lair = next(p for p in layout["placements"] if p["kind"] == "coliseum")
    stand_landmark(coliseum(), (vale.lair[0], vale.lair[1], 0), vale.lair_k, layout)
    place(terrain, [p for p in layout["placements"] if p is not lair], KINDS, turns=TURNS, shapes=SHAPES, little=("flowers", "scree"), skip=BUILT)


def build(layout):
    terrain = Terrain(layout)
    vale = Vale(terrain, layout)
    vale.heights()
    terrain.mesh(vale.colours(), (P.ROCK, P.ROCK_LIT, 9))
    vale.sow()
    vale.pave(painted("paving", "#d8bd8c", second="#e8d0a0", mottle=0.16, grain=18, worn=0.45))
    vale.pebbles(painted("pebbles", "#c4ab84", second="#ddc9a0", worn=0.2, vary=0))
    furnish(terrain, vale, layout)
    build_between(terrain, vale)
    dress(terrain, vale, layout)
    model.sun()
    model.sky()
    return GROUND, (0, layout["width"], TOP, layout["height"])
