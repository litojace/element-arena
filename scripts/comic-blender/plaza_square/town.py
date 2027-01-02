"""What stands round the square: the Plaza's six houses, its trees, pines and
bushes. Places are the painting's own (x across, z away from the fountain)."""
import dataclasses
import json
import math

import kit
import numpy as np
from kinds import LITTLE, THING

import nature

from . import borrowed
from .borrowed import SIZE
from .lights import pane
from .views import spot

from plants.grove import fruits
from plants.species import HABITS, Tree
from plaza import bush, rock, tree
from plaza import palette as P
from plaza.house.build import house

# Across, away, how far it is turned to the square (radians), in the order of
# packages/shared/src/plaza.ts PLAZA_HOUSES.
HOUSES = ((-2090, 960, 0.52), (-1530, 1300, 0.26), (-860, 1040, 0.15), (800, 1040, -0.15), (1420, 1300, -0.26), (2030, 960, -0.52))
HOUSE = 1.25 * SIZE   # plaza-surround.ts PLAZA_SCALE.house
# Across, away, its leaves, its seed, how large, its fruit's color.
TREES = (
    (-1740, 222, "cherry", 16, 1.0, None), (1740, 222, "green", 22, 1.0, None),
    (-2420, 860, "green", 52, 1.05, "#e8413a"), (2460, 860, "cherry", 50, 1.0, None),
    (-1190, 1700, "mint", 15, 1.10, None), (330, 1850, "cherry", 18, 1.0, None), (1130, 1750, "autumn", 21, 1.10, None),
    (-2060, 2000, "mint", 13, 1.15, None), (2100, 1950, "lime", 25, 1.15, None),
)
PINES = ((-330, 1900, 41, 1.0), (690, 1900, 42, 1.05), (-2700, 1900, 43, 1.1), (2740, 1900, 40, 1.1))
BUSHES = ((-1420, 930, "flower", 60, 58), (-1180, 930, "green", 61, 66), (1120, 930, "rose", 32, 66), (1400, 930, "flower", 63, 62),
          (-1490, 20, "rose", 3, 78), (1500, 20, "flower", 6, 78), (-350, 1240, "flower", 64, 52), (360, 1240, "rose", 65, 52))
ROCKS = ((-1960, 40, 71, 40), (1990, 50, 72, 46))


def grown(leaves, seed, size, fruit):
    """One of the Plaza's trees, whole. Its crown is as it grows, rounder than
    the game's, which is cut flat to be seen from above."""
    wide = 150 * size
    kind, _, stem = tree.CROWNS["deep" if fruit else leaves]
    one = Tree(dataclasses.replace(HABITS[kind], bark=HABITS[tree.STEMS[stem][0]].bark, trunk=0.042, twigs=430, light=(0.44, 0.34, 0.24)), seed, P.GREENS[leaves])
    k = (wide * tree.WIDE, wide * tree.WIDE, wide * tree.TALL)
    for mesh in one.wood:
        kit.stand(mesh, (0, 0, 0), k, index=THING)
    kit.stand(one.leaves, (0, 0, 0), k, index=LITTLE)
    if fruit:
        kit.stand(fruits(one, fruit, 13, 0.036, seed, k[0] / k[2]), (0, 0, 0), k, index=THING)


def pine(seed, size=1.0):
    """Close boughs to the ground: the Plaza's own is made for a view from above."""
    dark, body, light = P.GREENS["pine"]
    kit.stand(nature.pine(seed, (dark, body, light), "#8a6248", light), (0, 0, 0), 0.95 * size, index=LITTLE)


def put(build, x, z, size=SIZE, turn=0.0):
    return borrowed.move(borrowed.made_by(build), (*spot(x, z), 0), size, turn)


def houses(lit):
    sprites = borrowed.manifest()
    keys = sorted((k for k in sprites if k.startswith("house:")), key=lambda k: json.loads(k.split(":", 1)[1])["sd"])
    for key, (x, z, turn) in zip(keys, HOUSES, strict=True):
        things = put(lambda: house(key, sprites[key]), x, z, HOUSE, turn)
        if lit:
            borrowed.repaint(things, pane(False), pane(True))


def green():
    for x, z, leaves, seed, size, fruit in TREES:
        put(lambda: grown(leaves, seed, size, fruit), x, z, turn=seed * 0.7)
    for x, z, seed, size in PINES:
        put(lambda: pine(seed, size), x, z)
    for x, z, kind, seed, wide in BUSHES:
        put(lambda: bush.bush(f"bush:{kind}:{seed}:{wide}"), x, z)
    for x, z, seed, wide in ROCKS:
        put(lambda: rock.rock(f"rock:{seed}:{wide}"), x, z)


def wood(seed=7, many=46):
    """The trees past the last houses, a few kinds over and over."""
    r = np.random.default_rng(seed)
    kinds = [borrowed.made_by(lambda: grown(leaves, 80 + i, 1.0, None)) for i, leaves in enumerate(("green", "lime", "mint"))]
    kinds.append(borrowed.made_by(lambda: pine(41)))
    for i in range(many):
        x = -6200 + 12400 * (i + float(r.uniform(-0.3, 0.3))) / (many - 1)
        z = float(r.uniform(3000, 5200))
        which = int(r.choice(4, p=(0.38, 0.16, 0.16, 0.30)))
        borrowed.copies(kinds[which], (*spot(x, z), 0), SIZE * float(r.uniform(0.95, 1.5)), float(r.uniform(0, math.tau)))
    for things in kinds:
        for o in things:
            o.hide_render = True
