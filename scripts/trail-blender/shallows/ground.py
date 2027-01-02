"""Pearlwater Shallows' near land: the Flats and the sea over them, the
boardwalk, the causeway and everything that stands along them."""
import math

import numpy as np

import model
from apart import stand_apart
from camera import GROUND, UNIT
from decking import PLANK, boardwalk
from kinds import LITTLE, THING
from kit import stand
from placing import place
from terrain import Terrain, stand_landmark
from things import rowboat
from waterside import palm

from . import palette as P
from . import props
from .idol import WIDE, idol
from .land import Flats
from .light import SKYLIGHT, SUN
from .sandbank import Bar, castle_on
from .stonework import causeway

TOP = 110
TURNS = {"reeds": 1.2, "reedBed": 0.5, "reef": 0.5, "crate": 0.25, "crabPot": 0.3, "seaStar": math.pi, "scallop": 0.7, "weed": math.pi, "rowboat": 0.16,
         "ruinColumn": 0.6, "ruinStump": 0.6, "pearlClam": 0.15}
SHAPES = {"harborHouse": 2, "reeds": 4, "reedBed": 3, "reef": 4, "ruinColumn": 3, "ruinStump": 2, "seaStar": 3, "crate": 2, "pearlClam": 2, "weed": 3, "scallop": 2}
SMALL = ("scallop", "seaStar", "weed")
SOFT_EDGED = (*SMALL, "reeds", "reedBed")  # the pen leaves them alone
# What stands on the boardwalk, and what the tide covers or floats.
# Lamp posts right before a house: how far each moves along the deck (painting units).
LAMPS_APART = {("driftdock", "lampPost", 564): -60, ("bakery", "lampPost", 547): -50}
ON_DECK = ("lampPost", "crate", "crabPot", "mooring")
UNDER = ("pearlClam", "seaStar", "scallop", "weed", "anchor", "tidePool", "seedling")
FLOATS = ("rowboat", "lilyPan", "frostPool")
# How far foam stands off what wades, in its own widths (across, away).
WADES = {"reeds": (0.30, 0.28), "reedBed": (0.36, 0.26), "reef": (0.43, 0.30), "ruinColumn": (0.60, 0.62), "ruinStump": (0.60, 0.62), "wreck": (0.40, 0.16),
         "seedling": (0.42, 0.5), "house": (0.52, 0.40), "harborHouse": (0.52, 0.44), "boatHouse": (0.52, 0.5), "bakery": (0.52, 0.44)}
# The boats down off the roofs once the tide is in: from which stop, how far
# along, how far before the deck (painting units), and the band they wear.
FLEET = (("driftdock", -205, 62, P.CORAL, 0.1), ("driftdock", 214, 84, "#e8b04e", 2.9), ("bakery", -196, 70, P.BLUE, 0.15), ("bakery", 204, 92, P.CORAL, 3.0))


class Standing:
    """Where each prop's foot is: on the deck, on the water or on the sand."""

    def __init__(self, terrain, flats):
        self.t, self.flats = terrain, flats

    def __call__(self, p):
        x = p["x"] / UNIT
        if p["kind"] in ON_DECK:
            y, half = float(self.t.road_y(x)), float(self.t.road_half(x)) - 0.13
            return x, max(y - half, min(y + half, GROUND.y_at(p["y"]))), 0.0
        if p["kind"] in FLOATS and (self.flats.tide == "in" or p["kind"] != "rowboat"):
            z = self.flats.level + (0.0 if p["kind"] != "rowboat" else -0.045 * p["k"])
            return x, GROUND.y_at(p["y"], z), z
        x, y, z = self.t.foot(p["x"], p["y"])
        if p["kind"] == "reef":  # its head stays out of the highest tide
            z = max(z, self.flats.level - 0.15 * p["k"])
        return x, y, z - (0.02 if p["kind"] in ("rowboat", "reef") else 0)

    def in_water(self, placements):
        """The ovals foam is torn round."""
        out = []
        for p in placements:
            if p["kind"] in WADES:
                x, y, z = self(p)
                if z < self.flats.level - 0.005:
                    a, b = WADES[p["kind"]]
                    w = p["w"] * p["k"] / UNIT
                    out.append((x, y, a * w, b * w))
        return out


def fleet(terrain, flats, layout):
    """Returns the boats' ovals of foam."""
    spots = []
    stops = {p["scene"]: layout["stops"][p["stop"]][0] for p in layout["placements"]}
    for i, (scene, along, past, band, turn) in enumerate(FLEET):
        x = (stops[scene] + along) / UNIT
        row = GROUND.row(float(terrain.road_y(x)) - float(terrain.road_half(x))) + past
        k = layout["rows"][int(row)][0] * 0.92
        y = GROUND.y_at(row, flats.level)
        stand(rowboat(20 + i, band), (x, y, flats.level - 0.045 * k), k, turn)
        spots.append((x, y, 0.40 * k, 0.15 * k))
    return spots


def leavings(terrain, flats, layout, kinds):
    """What the tide left on the sand: weed, shells, stars."""
    r = np.random.default_rng(140)
    made = {(kind, n): kinds[kind](n) for kind in SMALL for n in (1, 2, 3)}
    for _ in range(420):
        x, row = r.uniform(0, layout["width"]), r.uniform(400, 768)
        at = terrain.foot(x, row)
        off = abs(at[1] - terrain.road_y(at[0])) - terrain.road_half(at[0])
        if at[2] < flats.level + 0.01 or off < 0.2 or any(abs(x - sx) < 80 and abs(row - sy) < 80 for sx, sy in layout["stops"]):
            continue
        kind = SMALL[int(r.choice(3, p=(0.3, 0.15, 0.55)))]
        shape, k, turn = made[kind, int(r.integers(1, 4))], layout["rows"][int(row)][0] * float(r.uniform(0.6, 1.0)), float(r.uniform(-3, 3))
        # (Swept off the landing: there they stuck in its steps and its towers.)
        if flats.bar.rise(at[0], at[1], 0.5) < 0.05:
            stand(shape, at, k, turn, LITTLE)


def islets(terrain, flats):
    """Palms and stones on the sandy islets out in the shallows."""
    r = np.random.default_rng(150)
    palms, rocks = [palm(i) for i in range(1, 5)], [props.reef(i) for i in range(11, 14)]
    for cx, cy, a, b in flats.islets:
        for i in range(int(r.integers(3, 6))):
            x, y = cx + float(r.normal(0, a * 0.33)), cy + float(r.normal(0, b * 0.28))
            stand(palms[int(r.integers(4))], (x, y, float(terrain.ground(x, y)) - 0.02), float(r.uniform(0.62, 0.85)), float(r.uniform(-0.5, 0.5)) + (0 if i % 2 else math.pi), THING)
        for sx in (-1, 1):
            x, y = cx + sx * a * float(r.uniform(0.75, 1.0)), cy - b * float(r.uniform(0.2, 0.6))
            stand(rocks[int(r.integers(3))], (x, y, float(terrain.ground(x, y)) - 0.03), float(r.uniform(0.35, 0.6)), 0, THING)


def plank_end(terrain, x):
    """Where a whole plank ends next to `x`: the stone starts there, with no
    gap for a foot to slip in."""
    return terrain.x0 + (round((x - terrain.x0) / PLANK) - 0.5) * PLANK


def build(layout):
    terrain = Terrain(layout)
    pool = next(p["stop"] for p in layout["placements"] if p["scene"] == "frostPool")
    stone_from = plank_end(terrain, layout["stops"][pool][0] / UNIT + 0.60)
    lair = next(p for p in layout["placements"] if p["kind"] == "idolSteps")
    x, k = lair["x"] / UNIT, lair["k"]
    front = GROUND.y_at(lair["y"])
    bar = Bar(x, float(terrain.road_y(x)) + float(terrain.road_half(x)) + 0.02, front + 1.1 * k, WIDE * k / 2 + 0.06)
    flats = Flats(terrain, layout, stone_from, bar)
    flats.heights()
    terrain.mesh(flats.colours(), (P.SAND, P.SAND_DRY, 9))
    spots = boardwalk(terrain, stone_from)
    causeway(terrain, stone_from)
    castle_on(bar)
    stand_landmark(idol(), (x, front + 1.40 * k, 0.05), k * 0.96, layout)

    before = layout["before"]
    kinds = props.kinds(before)
    where = Standing(terrain, flats)
    rest = [p for p in stand_apart(layout["placements"], LAMPS_APART) if p["kind"] != "idolSteps" and (before or p["kind"] not in UNDER)]
    place(terrain, rest, kinds, turns=TURNS, shapes=SHAPES, little=SOFT_EDGED, foot=where)
    spots += where.in_water(rest)
    if before:
        leavings(terrain, flats, layout, kinds)
    else:
        spots += fleet(terrain, flats, layout)
    islets(terrain, flats)
    flats.pour(spots)
    model.sun(**SUN)
    model.sky(*SKYLIGHT)
    return GROUND, (0, layout["width"], TOP, layout["height"])
