"""Inkwell Gardens' near land: the lake and its jetty, the cobbled way, the
quay's houses, the hedges and the Lantern Yard."""
import math

import numpy as np

import lamps
import meadow
from apart import stand_apart
from camera import GROUND, UNIT
from decking import boardwalk
from kinds import LITTLE, THING
from kit import Shape, hue, stand
from nature import flowers
from nature import hedge as clipped
from paving import cobbles, landing
from placing import place
from terrain import Terrain, stand_landmark
from waterside import lily_pan

from . import gate, props, yard
from . import palette as P
from .land import LEVEL, Lawns, quay_x
from .light import moonlight
from .masonry import stone

TOP = 110
TURNS = {"cherry": math.pi, "maple": math.pi, "evergreen": math.pi, "shrub": 0.5, "topiaryCat": 0.25, "stoneLantern": 0.3}
SHAPES = {"cherry": 5, "maple": 4, "evergreen": 4, "shrub": 3, "rowHouse": 2}
TREES = ("cherry", "maple", "evergreen")
AFLOAT = ("mooredBoat",)
# Trees the layout stands right behind another thing, seen through it or cut by
# it: how far each moves along the lawn (painting units).
TREES_APART = {("jetty", "cherry", 364): -92, ("teahouseRow", "cherry", 462): -104, ("teahouse", "cherry", 465): -118, ("yardWall", "maple", 363): 104}
YARD_TREES = 0.80
FAR_EDGE = 80  # how many rows below its own a thing may stand, where the lawns end


def garden_edge(terrain, kinds, width):
    """The rest of the garden along the horizon: tree behind tree, and a
    clipped hedge before them."""
    r = np.random.default_rng(480)
    made = {k: [kinds[k](50 + i) for i in range(3)] for k in TREES}
    hedge = Shape("edge", 3)
    clipped(hedge, P.HEDGE, -0.9, 0.9, 0.0, 0.3, 0.26)
    hedge = hedge.mesh()
    for row, step, size in ((322, 34, 0.50), (334, 48, 0.62), (348, 88, 0.72)):
        x = -40.0
        while x < width + 40:
            kind = ("evergreen", "cherry", "evergreen", "maple", "cherry")[int(r.integers(5))]
            at = terrain.foot(x, row + float(r.uniform(-4, 4)), FAR_EDGE)
            stand(made[kind][int(r.integers(3))], at, size * float(r.uniform(0.75, 1.2)), float(r.uniform(-3, 3)), THING)
            x += step * float(r.uniform(0.6, 1.5))
    x = 330.0
    while x < width + 90:
        stand(hedge, terrain.foot(x, 356, FAR_EDGE), (0.62, 0.62, 0.62), 0, THING)
        x += 110 * float(r.choice((1, 1, 1, 1.35)))


def low_behind_wall(p):
    """The yard's trees a little smaller, so crown stands clear of crown."""
    return {**p, "k": p["k"] * YARD_TREES} if p["scene"] == "lanternYard" and p["kind"] in TREES else p


def petals(terrain, lawns, placements):
    """Fallen blossom under the cherries, and a little everywhere."""
    r = np.random.default_rng(482)
    s = Shape("petals", 1)
    tones = [hue(c, worn=0, mottle=0.04) for c in P.CHERRY[1:]]
    spots = [(p["x"], p["y"] + 6, 46 * p["k"], 9 * p["k"], 60) for p in placements if p["kind"] == "cherry"]
    spots += [(float(r.uniform(280, terrain.width * UNIT)), float(r.uniform(400, 768)), 40, 12, 9) for _ in range(120)]
    for cx, cy, a, b, many in spots:
        for _ in range(many):
            x, row = float(r.normal(cx, a * 0.6)), float(r.normal(cy, b * 0.7))
            if not (quay_x(row) * UNIT + 30 < x < terrain.width * UNIT and 345 < row < 772):
                continue
            px, py, z = terrain.foot(x, row, FAR_EDGE)
            if z < LEVEL + 0.03:
                continue
            q = float(r.uniform(0.014, 0.024))
            s.use(tones[int(r.integers(2))]).ball((px, py, z + 0.045), q, (1.2, 1.0, 0.3), 1)
    stand(s.mesh(), (0, 0, 0), index=LITTLE)


def blooms(terrain, lawns, placements):
    """Moonflowers in drifts over the open lawns, thicker round the ponds."""
    shapes = [flowers(60 + i, tones, "#4f8068") for i, tones in enumerate((P.MOONFLOWERS, P.MOONFLOWERS[:2], P.MOONFLOWERS[1:]))]
    by_ponds = [(p["x"] + side * 66 * p["k"], p["y"] - 14) for p in placements if p["kind"] == "lilyPond" for side in (-1, 1)]
    meadow.drifts(terrain, shapes, placements, lawns.open, 54, by_ponds, seed=484)


def pads(terrain, lawns):
    """Lily pads on the ponds and the lake."""
    r = np.random.default_rng(483)
    shapes = [lily_pan(i) for i in (1, 2, 3)]
    for i, (cx, cy, a, b) in enumerate(lawns.ponds):
        stand(shapes[i % 3], (cx + 0.04, cy - 0.62 * b, LEVEL), (a * 0.95, a * 0.80, a * 0.95), 0, THING)
    for x, row in ((96, 412), (158, 398), (88, 728), (120, 700)):
        stand(shapes[int(r.integers(3))], (x / UNIT, GROUND.y_at(row, LEVEL), LEVEL), float(r.uniform(0.6, 0.8)), 0, THING)


def build(layout):
    lit = not layout["before"]
    terrain = Terrain(layout)
    lawns = Lawns(terrain, layout)
    lawns.heights()
    terrain.mesh(lawns.colours(), (P.STONE, P.STONE_LIT, 9))
    lawns.sow()
    # the planks reach over the lake's slanting edge, up to the first cobbles
    shore = quay_x(600) + 0.22
    spots = boardwalk(terrain, shore)
    lawns.quay(stone)
    cobbles(terrain, shore - 0.05, terrain.x1, [hue(c, second=P.STONE_LIT, mottle=0.14, worn=0.4, vary=0) for c in P.COBBLES])

    kinds = props.kinds(lit)

    def foot(p):
        x = p["x"] / UNIT
        if p["kind"] in AFLOAT:
            return x, GROUND.y_at(p["y"], LEVEL), LEVEL
        if p["kind"] in ("bridge", "lilyPond"):
            return x, GROUND.y_at(p["y"]), 0.0
        if p["kind"] == "yardEnd":
            x += props.YARD_PAST * p["k"]
            return x, GROUND.y_at(p["y"]), float(terrain.ground(min(x, terrain.width), GROUND.y_at(p["y"])))
        return terrain.foot(p["x"], p["y"], FAR_EDGE)

    placements = [low_behind_wall(p) for p in stand_apart(layout["placements"], TREES_APART)]
    lair = next(p for p in placements if p["kind"] == "yardGate")
    rest = [p for p in placements if p is not lair]
    x, y, k = lair["x"] / UNIT, GROUND.y_at(lair["y"]), lair["k"]
    landing(terrain, x, y, 4.75 * k, stone)
    stand_landmark(gate.gate(lit), (x, y, 0.05), k, layout)
    for side in (-1, 1):  # the wall on both sides of it
        a, b = sorted((side * 0.62, side * 2.20))
        stand(yard.wall(f"gate-wall-{side}", a, b, gate.WALL, (side * 1.42, side * 2.20), lit), (x, y + 0.05 * k, 0.05), k, index=THING)
    yard.behind(x, y, terrain.width, lit)
    place(terrain, rest, kinds, turns=TURNS, shapes=SHAPES, foot=foot)
    stand(props.fall(1), (lawns.brook[0][0], lawns.brook[0][1], -0.02), 0.9, 0, THING)
    garden_edge(terrain, kinds, layout["width"])
    petals(terrain, lawns, placements)
    blooms(terrain, lawns, placements)
    pads(terrain, lawns)
    spots += [(p["x"] / UNIT - 0.08, GROUND.y_at(p["y"], LEVEL) + 0.42, 0.42, 0.18) for p in rest if p["kind"] in AFLOAT]
    lawns.pour(spots)
    moonlight()
    if lit:
        lamps.light_props(rest, foot, props.LAMPS)
        lamps.light_props([lair], lambda _: (x, y, 0.05), {"yardGate": gate.LAMPS})
    lamps.kindle()
    return GROUND, (0, layout["width"], TOP, layout["height"])
