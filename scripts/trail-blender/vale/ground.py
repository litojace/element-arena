"""Stonefleece Vale's near land: the ground, the road and everything that
stands along it, where the layout puts it."""
import math

import model
from camera import GROUND, UNIT
from kit import painted, stand
from terrain import Terrain

from . import palette as P
from .coliseum import coliseum
from .land import Vale
from .props import KINDS

# How a kind may turn as it stands (radians each way): what has a front keeps it.
TURNS = {"pine": math.pi, "bush": math.pi, "scree": math.pi, "flowers": 0.6, "rock": 0.9, "cliff": 0.5,
         "column": 0.5, "brokenColumn": 0.4, "drum": 0.25, "tent": 0.35, "dummy": 0.2, "cart": 0.12, "fence": 0.06}
# How many shapes of a kind there are, so no two neighbors match.
SHAPES = {"pine": 5, "bush": 3, "rock": 5, "scree": 3, "flowers": 4, "tent": 2, "cliff": 3, "bannerPost": 2}


def furnish(terrain, vale, layout):
    made, count = {}, {}
    for p in layout["placements"]:
        kind, k = p["kind"], p["k"]
        if kind == "coliseum":
            stand(coliseum(), (vale.lair[0], vale.lair[1], 0), k, index=model.THING)
            continue
        i = count[kind] = count.get(kind, -1) + 1
        shape = i % SHAPES.get(kind, 1)
        if (kind, shape) not in made:
            made[kind, shape] = KINDS[kind](shape + 1)
        x, y, z = terrain.foot(p["x"], p["y"])
        turn = TURNS.get(kind, 0) * (((p["seed"] * 0.618) % 1) * 2 - 1)
        stand(made[kind, shape], (x, y, z), k, turn, model.THING, mirror=p["flip"])


def build(layout):
    terrain = Terrain(layout)
    vale = Vale(terrain, layout)
    vale.heights()
    terrain.mesh(vale.colours())
    vale.sow()
    vale.pave(painted("paving", "#d8bd8c", second="#e8d0a0", mottle=0.16, grain=18, worn=0.45))
    furnish(terrain, vale, layout)
    model.sun()
    model.sky()
    return GROUND, (0, layout["width"], 200, layout["height"])
