"""The finale's near land: the road where chapter 1 began, by night, the hole
Pangrove dug into the hill, and down it the hall under the Coliseum."""
import math

import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import LITTLE, THING
from kit import hue, timber
from placing import place
from vale import props as vale

from . import palette as P
from . import court, earth, growth, hall, light, notes, props
from .cut import RIDGE, hill
from .earth import nugget
from .land import STEPS, Hall, Night, bow

TURNS = {"pine": math.pi, "bush": math.pi, "flowers": 0.6, "rock": 0.9, "rootFern": math.pi, "standingStone": 0.35, "fallenStone": 1.5, "cottage": 0.12, "mossSeat": 0.4}
SHAPES = {"pine": 3, "bush": 2, "rock": 2, "rootFern": 4, "standingStone": 4, "fallenStone": 2}
# Pines on the hill over the hole: across, how tall in the picture.
PINES = ((12.94, 104), (13.72, 138), (15.48, 116), (16.42, 150), (10.6, 84), (11.4, 70))
# Amber in the hall's banks: across, how high over the floor, how big.
AMBER = ((2484, 66, 15), (2506, 42, 21), (2792, 66, 24), (2776, 34, 13), (3292, 104, 27), (3266, 74, 16), (3322, 74, 13), (3664, 112, 23), (3640, 82, 14), (3694, 80, 12), (4146, 150, 25), (4176, 116, 16), (4300, 170, 14))


def way_down(terrain):
    """The way down's steps: a bowed log laid across the road at each edge."""
    s = kit.Shape("way-down", 7)
    for i, x in enumerate(STEPS):
        mid, half = float(terrain.road_y(x)), float(terrain.road_half(x)) * 0.97
        s.use(timber(("#8f6440", "#7c5638", "#a07048")[i % 3], "#4a3022"))
        z = float(terrain.ground(x + 0.18, mid)) + 0.002
        s.tube([(x + float(bow(v)), mid + v * half, z + 0.012 * math.sin(v * 5 + i)) for v in np.linspace(-1, 1, 9)], [0.012 + 0.018 * math.sin(math.pi * (k + 0.6) / 9.2) for k in range(9)], 9)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def bank_amber(terrain):
    """Amber in the banks, lighting the wall round it."""
    for x, up, size in AMBER:
        row = 400 - up
        ys = np.arange(5.0, 7.6, 0.02)
        rows = GROUND.row(ys, terrain.ground(np.full_like(ys, x / UNIT), ys))
        hit = np.nonzero(rows <= row)[0]
        if not len(hit):
            raise SystemExit(f"roots/ground.py: no bank behind the amber at x {x}, row {row}")
        nugget(x / UNIT, float(ys[hit[0]]) - 0.04, row, size)
    for x, z in ((25.0, 0.75), (27.9, 0.75), (32.9, 1.15), (36.6, 1.15), (41.6, 1.6)):
        lamps.light((x, 5.35, z), 13, P.AMBER)


def litter(under, placements, many=190, seed=871):
    """Small ferns, moss and broken stone on the hall's floor, none under a
    placed thing or on the way."""
    r = np.random.default_rng(seed)
    shapes = [props.root_fern(21), props.root_fern(22), props.moss_tuft(1), props.moss_tuft(2), props.shard(1), props.shard(2)]
    taken = [(p["x"] / UNIT, GROUND.y_at(p["y"]), p["w"] * p["k"] / 160) for p in placements]
    for _ in range(many):
        x, y = float(r.uniform(13.5, 43.8)), float(r.choice((r.uniform(-4.4, -2.3), r.uniform(2.0, 4.9))))
        if under.open(x, y) and all(math.hypot(x - px, y - py) > half + 0.1 for px, py, half in taken):
            kit.stand(shapes[int(r.integers(len(shapes)))], (x, y, float(under.t.ground(x, y)) - 0.01), float(r.uniform(0.45, 0.95)), float(r.uniform(-3, 3)), LITTLE)


def build(layout):
    awake = not layout["before"]
    night, under = Night(layout), Hall(layout)
    night.build()
    under.build()
    ground = under.t.ground
    under.pebbles(hue(P.SLATE_DARK, second=P.EARTH_LIT, mottle=0.2, worn=0.2, vary=0))
    earth.cut_face()
    earth.back(ground)
    way_down(under.t)
    bank_amber(under.t)
    hall.gallery()
    hall.arches(ground)
    hall.stair(awake, ground)
    hall.spire(awake)
    hall.roof()
    court.floor(awake)
    court.paved_way(under.t, 34.76, 1.25, 5.25)
    notes.beds(ground)
    growth.grow(ground, awake)
    if awake:
        notes.awake(ground)
        court.nest()
    litter(under, layout["placements"])
    trees = [vale.pine(60 + i) for i in range(3)]
    for i, (x, tall) in enumerate(PINES):
        kit.stand(trees[i % 3], (x, RIDGE + 0.05, float(hill(x, RIDGE + 0.05)) - 0.04), tall / 205, i * 1.3, THING)
    foot = lambda p: (night if p["scene"] in ("nightRoad", "hunt") else under).t.foot(p["x"], p["y"], 30)
    place(night.t, layout["placements"], props.KINDS, turns=TURNS, shapes=SHAPES, little=("flowers", "rootFern"), foot=foot)
    lamps.light_props(layout["placements"], foot, props.LAMPS)
    light.moonbeams()
    light.night()
    lamps.kindle()
    return GROUND, (0, layout["width"], 0, layout["height"])
