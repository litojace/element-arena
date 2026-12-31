"""Candlewax Peaks' near land: Hearthhollow, the red canyon, the Wish Wall,
the chestnut grove, the High Steps and the Sky Terrace."""
import math

import numpy as np

import kit
import lamps
from camera import GROUND, UNIT
from kinds import LITTLE, THING
from kit import Shape, hue
from nature import scree
from placing import place
from terrain import Terrain

from . import palette as P
from . import props, steps, terrace
from .fires import ember_rain, light_braziers
from .houses import honey_house, plum_house, rust_house, slate_house
from .land import DECK, GROVE, VILLAGES, Mount
from .light import sundown

TOP = 110
UPPER = (((-1.35, -0.45, 0.62, 1.45), (-2.0, -0.95, 0.15, 1.15)), ((-1.35, -0.45, 0.62, 1.45), (-1.3, -0.4, 0.5, 1.3)))
TURNS = {"chestnutTree": math.pi, "obsidian": 0.6, "redRock": 1.0, "basaltRock": 1.0, "tuft": math.pi, "hoodoo": 0.5, "candles": 0.3}
SHAPES = {"hoodoo": 3, "chestnutTree": 2, "candles": 2, "redRock": 2, "basaltRock": 2, "tuft": 2, "scorch": 3, "terraceBrazier": 1}


def upper_village(middle, places, seed):
    """The houses on the benches behind a village, small and cold, a chestnut
    at each end. `places` says how far from its middle they stand, on each
    bench."""
    r = np.random.default_rng(seed)
    builders = (honey_house, plum_house, rust_house, slate_house)
    for (front, high), xs, k in zip(steps.BENCH, places, (0.58, 0.46)):
        for i, dx in enumerate(xs):
            made = builders[(i + seed) % 4](20 + i)
            kit.stand(made, (middle + dx, front + 0.72, high - 0.02), k * float(r.uniform(0.94, 1.06)), float(r.uniform(-0.15, 0.15)), THING)
    tree, wax = props.chestnut_tree(7), props.candles(5)
    for dx, k in ((-2.15, 0.62), (2.22, 0.56)):
        kit.stand(tree, (middle + dx, steps.BENCH[0][0] + 0.62, steps.BENCH[0][1] - 0.03), k, float(r.uniform(-3, 3)), THING)
    kit.stand(wax, (middle + 0.10, steps.BENCH[0][0] + 0.42, steps.BENCH[0][1]), 0.62, 0, THING)


def grove(terrain):
    """More chestnuts behind the road's two, smaller with distance, clear of
    the village's bench, the High Steps' cliff and the festival pole."""
    r = np.random.default_rng(741)
    trees = [props.chestnut_tree(30 + i) for i in range(3)]
    for y, k, step in ((5.9, 0.62, 0.50), (4.9, 0.68, 0.60), (3.9, 0.74, 0.80)):
        x = GROVE[0] + 0.6
        while x < GROVE[1] - 0.45:
            px, py = x + float(r.uniform(-0.12, 0.12)), y + float(r.uniform(-0.2, 0.2))
            kit.stand(trees[int(r.integers(3))], (px, py, float(terrain.ground(px, py)) - 0.02), k * float(r.uniform(0.86, 1.12)), float(r.uniform(-3, 3)), THING)
            x += step * float(r.uniform(0.8, 1.25))


def fallen_leaves(terrain, placements):
    r = np.random.default_rng(742)
    s = Shape("fallen-leaves", 1)
    tones = [hue(c, worn=0, mottle=0.05, vary=0) for c in (*P.CHESTNUT, "#8f4a26")]
    trees = [(p["x"] / UNIT, GROUND.y_at(p["y"])) for p in placements if p["kind"] == "chestnutTree"]
    spots = [(cx, cy, 0.42, 0.42, 110) for cx, cy in trees] + [(float(r.uniform(GROVE[0] - 0.2, GROVE[1] + 0.2)), float(r.uniform(-4.2, 3.6)), 0.35, 0.3, 12) for _ in range(70)]
    for cx, cy, a, b, many in spots:
        for _ in range(many):
            x, y = float(r.normal(cx, a)), float(r.normal(cy, b))
            if x > DECK - 1 or not -4.6 < y < 4:
                continue
            q, t = float(r.uniform(0.022, 0.042)), float(r.uniform(0, math.tau))
            z = float(terrain.ground(x, y)) + 0.012
            s.use(tones[int(r.integers(4))]).add([(x + q * math.cos(t), y + q * math.sin(t), z + 0.010), (x + 0.45 * q * math.cos(t + 1.57), y + 0.45 * q * math.sin(t + 1.57), z), (x - q * math.cos(t), y - q * math.sin(t), z + 0.006), (x - 0.45 * q * math.cos(t + 1.57), y - 0.45 * q * math.sin(t + 1.57), z)], [(0, 1, 2, 3)])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build(layout):
    burning = not layout["before"]
    terrain = Terrain(layout)
    mount = Mount(terrain)
    mount.heights()
    terrain.mesh(mount.colours(), (P.RED_DARK, P.RED_LIT, 8))
    mount.pave()
    placements = layout["placements"]
    steps.raise_steps()
    steps.hang_wishes()
    for i, (a, b) in enumerate(VILLAGES):
        upper_village(4.6 if i == 0 else (a + b) / 2, UPPER[i], 750 + i)
    grove(terrain)
    fallen_leaves(terrain, placements)

    keeper = next(p for p in placements if p["kind"] == "terraceBrazier" and p["scene"] == "skyTerrace")["x"] / UNIT
    terrace.deck(terrain, keeper)
    terrace.ring_floor(keeper, float(terrain.road_y(keeper)), terrace.CIRCLE, True)
    pole = next(p for p in placements if p["kind"] == "festivalPole")["x"] / UNIT + 2.05
    terrace.ring_floor(pole, float(terrain.road_y(pole)), terrace.FIRE_RING, False)

    foot = lambda p: (p["x"] / UNIT, GROUND.y_at(p["y"]), 0.0) if p["x"] / UNIT > DECK else terrain.foot(p["x"], p["y"], 40)
    place(terrain, placements, props.kinds(burning), turns=TURNS, shapes=SHAPES, little=("scorch",), foot=foot)
    mount.litter([scree(1, props.dark_stone()), scree(2, props.red()), props.tuft(11), props.tuft(12)], placements)
    ember_rain(12.7, 17.6)
    lamps.light_props(placements, foot, props.HEARTH)
    if burning:
        light_braziers(placements, foot)
        lamps.light_props(placements, foot, props.FIRES)
    sundown()
    lamps.kindle()
    return GROUND, (0, layout["width"], TOP, layout["height"])
