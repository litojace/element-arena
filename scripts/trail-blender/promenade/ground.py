"""Prism Promenade's near land: the boulevard from the West Arch to the Sun
Atrium, and the park behind it."""
import math
from functools import partial

import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import THING
from paving import landing
from placing import place
from terrain import Terrain, stand_landmark

from . import props
from .atrium import atrium
from .atrium import lamps as door_light
from .garden import open_runs, plant
from .gate import west_gate
from .land import LAWN, Park, marble
from .light import shine
from .palette import BUTTER, LILAC, MINT, PEACH
from .rainbow import rainbow

TOP = 110
TURNS = {"palm": math.pi, "cypress": math.pi, "topiary": math.pi, "planter": 0.08}
SHAPES = {"palm": 2, "cypress": 3, "planter": 4}
POTTED, POT = ("palm", "cypress", "topiary"), 0.16  # and the room a pot takes
# Half the width each house keeps clear of the hedge.
HOUSES = {"peachGlasshouse": 0.72, "butterGlasshouse": 0.72, "lilacGlasshouse": 0.72, "sunAtrium": 2.56}
BUILT = ("westGate", "sunAtrium")
# The park's far row: how large its houses are, half a house's and half a
# cypress's width at full size, and the open air between two things.
FAR_HOUSE, HOUSE_HALF, CYPRESS_HALF, AIR = 0.56, 0.90, 0.20, (0.13, 0.30)
GATE_END, DOME_HALF = 2.80, 1.64  # what the West Arch and the Atrium's dome hide of it


def far_row(r, start, end):
    """One row from `start` to `end`: a glass house, a few cypresses, a glass
    house, with open air round each, so none covers another. Gives (kind,
    across, size)."""
    x, trees = start, 0
    while True:
        house = trees == 0 and x > start
        size = FAR_HOUSE if house else float(r.uniform(0.55, 0.85))
        half = size * (HOUSE_HALF if house else CYPRESS_HALF)
        if x + 2 * half > end:
            return
        yield ("house" if house else "cypress"), x + half, size
        trees = int(r.integers(1, 4)) if house or x == start else trees - 1
        x += 2 * half + float(r.uniform(*AIR))


def far_side(park, noon, runs):
    """The park's far side: glass houses along the rail and cypresses between
    them, over the `runs` (from, to) that nothing tall stands before."""
    r = np.random.default_rng(620)
    houses = [props.glasshouse(noon, f"far-glasshouse{i}", c, i) for i, c in enumerate((PEACH, BUTTER, LILAC, MINT))]
    trees = [props.cypress(False, 30 + i) for i in range(3)]
    dark = [props.glasshouse(True, f"dark-glasshouse{i}", c, i) for i, c in enumerate((PEACH, BUTTER, LILAC, MINT))]
    i = 0
    for kind, x, size in (thing for run in runs for thing in far_row(r, *run)):
        if kind == "cypress":
            kit.stand(trees[int(r.integers(3))], (x, park.rail_y + float(r.uniform(0.5, 0.9)), LAWN - 0.20), size, float(r.uniform(0, 6)), THING)
            continue
        lit = r.random() < 0.72 or noon  # drawn at noon too: the houses stay where they are
        kit.stand(houses[i % 4] if lit else dark[i % 4], (x, park.rail_y + 0.42, LAWN - 0.02), size, 0, THING, bool(i % 2))
        if lit and not noon:
            lamps.light((x, park.rail_y - 0.05, 0.10), 0.9)
        i += 1


def standing(park, p):
    """Where a prop's foot is: a pot stands clear before the hedge."""
    x, y = p["x"] / UNIT, GROUND.y_at(p["y"])
    return x, min(y, park.hedge_front(x) - POT) if p["kind"] in POTTED else y, 0.0


def build(layout):
    noon = layout["before"]
    terrain = Terrain(layout)
    park = Park(terrain, layout)
    park.heights()
    terrain.mesh(park.colours(), ("#b89f7c", "#dccaa8", 9))
    park.sow()
    park.pave()
    park.plant(sorted((p["x"] / UNIT - HOUSES[p["kind"]] * p["k"], p["x"] / UNIT + HOUSES[p["kind"]] * p["k"]) for p in layout["placements"] if p["kind"] in HOUSES))
    park.canal()
    park.rail()

    placements = layout["placements"]
    foot = partial(standing, park)
    kit.stand(west_gate(), (0, 0, 0), index=THING)
    lair = next(p for p in placements if p["kind"] == "sunAtrium")
    x, y, k = lair["x"] / UNIT, GROUND.y_at(lair["y"]), lair["k"]
    far_side(park, noon, [*open_runs(GATE_END, x - DOME_HALF * k), *open_runs(x + DOME_HALF * k, terrain.width + 0.6)])
    plant(terrain)
    landing(terrain, x, y - 0.62, 2.95 * k, marble, up=0.02)
    stand_landmark(atrium(noon), (x, y, 0.0), k, layout)
    place(terrain, placements, props.kinds(noon), turns=TURNS, shapes=SHAPES, skip=BUILT, foot=foot)
    lamps.light_props([lair], foot, {"sunAtrium": door_light(noon)})
    if not noon:
        kit.stand(props.basket(1), (1.87, GROUND.y_at(649), 0.0), index=THING)
        rainbow((x + 0.05, y + 2.1, -0.1), 3.54, 0.92)
        lamps.light_props(placements, foot, props.LAMPS)
    shine(noon)
    lamps.kindle()
    return GROUND, (0, layout["width"], TOP, layout["height"])
