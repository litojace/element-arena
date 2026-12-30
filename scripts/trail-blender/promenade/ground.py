"""Prism Promenade's near land: the boulevard from the West Arch to the Sun
Atrium, and the park behind it."""
import math

import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import LITTLE, THING
from paving import landing
from placing import place
from terrain import Terrain, stand_landmark

from . import props
from .atrium import atrium
from .atrium import lamps as door_light
from .gate import west_gate
from .land import LAWN, Park, marble
from .light import shine
from .palette import BUTTER, LILAC, MINT, PEACH
from .rainbow import rainbow

TOP = 110
TURNS = {"palm": math.pi, "cypress": math.pi, "topiary": math.pi, "planter": 0.08}
SHAPES = {"palm": 2, "cypress": 3, "planter": 4}
# Half the width each house keeps clear of the hedge.
HOUSES = {"peachGlasshouse": 0.72, "butterGlasshouse": 0.72, "lilacGlasshouse": 0.72, "sunAtrium": 2.56}
BUILT = ("westGate", "sunAtrium")


def far_side(park, noon, width):
    """The park's far side: glass houses along the rail, cypresses behind."""
    r = np.random.default_rng(620)
    houses = [props.glasshouse(noon, f"far-glasshouse{i}", c, i) for i, c in enumerate((PEACH, BUTTER, LILAC, MINT))]
    trees = [props.cypress(False, 30 + i) for i in range(3)]
    dark = [props.glasshouse(True, f"dark-glasshouse{i}", c, i) for i, c in enumerate((PEACH, BUTTER, LILAC, MINT))]
    x, i = 3.6, 0
    while x < width + 0.5:
        lit = r.random() < 0.72 or noon  # drawn at noon too: the houses stay where they are
        kit.stand(houses[i % 4] if lit else dark[i % 4], (x, park.rail_y + 0.42, LAWN - 0.02), 0.56, 0, THING, bool(i % 2))
        if lit and not noon:
            lamps.light((x, park.rail_y - 0.05, 0.10), 0.9)
        x += float(r.uniform(1.5, 2.3))
        i += 1
    for x in np.arange(2.9, width + 0.6, 0.36):
        if r.random() < 0.62:
            kit.stand(trees[int(r.integers(3))], (float(x) + float(r.uniform(-0.12, 0.12)), park.rail_y + float(r.uniform(1.1, 1.5)), LAWN - 0.42), float(r.uniform(0.55, 0.85)), float(r.uniform(0, 6)), THING)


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
    far_side(park, noon, terrain.width)

    placements = layout["placements"]
    foot = lambda p: (p["x"] / UNIT, GROUND.y_at(p["y"]), 0.0)
    kit.stand(west_gate(), (0, 0, 0), index=THING)
    lair = next(p for p in placements if p["kind"] == "sunAtrium")
    x, y, k = lair["x"] / UNIT, GROUND.y_at(lair["y"]), lair["k"]
    landing(terrain, x, y - 0.62, 2.95 * k, marble, steps=0, gap=0.014, index=LITTLE)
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
