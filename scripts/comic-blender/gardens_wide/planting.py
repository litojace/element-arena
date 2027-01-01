"""What stands on the hill, each at today's place (paint/gardens-wide.ts:
LANTERNS and planting(); paint/gardens-maze.ts: MAZE): part of the picture's
width, depth, height in the picture's units at depth 1."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from gardens.masonry import paper_lanterns, stone, wood
from gardens.props import SPAN, cat_eyes, drum_bridge, lantern, shrub, teahouse, topiary_cat, yard_wall
from kinds import LITTLE, THING
from kit import Shape
from nature import cloud_tree, flowers, hedge
from waterside import lily_pan

from . import hill
from .gate_shut import HALF, PIER, gate
from .views import CREST, STEP, UNIT, spot

LANTERNS = ((0.39, 1.06, 150), (0.5, 1.06, 150), (0.7, 1.07, 145), (0.905, 1.06, 150), (0.09, 1.07, 150), (0.352, 1.38, 140), (0.448, 1.42, 140),
            (0.378, 1.78, 135), (0.462, 1.86, 135), (0.88, 1.5, 135), (0.7, 1.62, 130), (0.385, 2.18, 130), (0.12, 1.8, 130))
CATS = ((0.462, 1.24, 160, 1), (0.682, 1.27, 155, -1), (0.36, 1.98, 160, -1), (0.69, 2.1, 165, 1), (0.265, 1.12, 150, 1))
CROWNS = {"cherry": P.CHERRY, "maple": P.MAPLE, "evergreen": P.EVERGREEN}
TREES = ((0.055, 1.2, 400, "cherry"), (0.115, 1.6, 370, "maple"), (0.03, 1.75, 390, "evergreen"), (0.19, 2.05, 330, "cherry"), (0.945, 1.22, 410, "maple"),
         (0.89, 1.72, 380, "cherry"), (0.975, 1.8, 390, "evergreen"), (0.79, 1.95, 340, "cherry"), (0.735, 2.25, 330, "evergreen"), (0.86, 2.3, 330, "maple"))
# Behind the Yard's wall.
TREES_BEYOND = ((0.27, 2.62, 400, "evergreen"), (0.335, 2.66, 430, "cherry"), (0.52, 2.62, 410, "evergreen"), (0.585, 2.66, 430, "cherry"), (0.645, 2.62, 390, "evergreen"))
# Paper lanterns on a cord: from, to, how high, how many, which lamps they are.
STRINGS = (((0.15, 1.08), (0.222, 1.08), 330, 4, "near"), ((0.222, 1.08), (0.345, 1.1), 330, 5, "near"), ((0.72, 1.12), (0.825, 1.12), 205, 4, "near"),
           ((0.825, 1.12), (0.93, 1.14), 205, 4, "near"), ((0.33, 1.6), (0.385, 1.62), 190, 2, "middle"), ((0.7, 1.9), (0.8, 1.9), 190, 4, "middle"))
BEDS = ((0.31, 1.22, 120), (0.585, 1.21, 130), (0.41, 1.95, 90))
HEDGE_HIGH, HEDGE_DEEP = 74, 0.045
# The maze's rows: depth, and from, to, where in it two eyes look out.
ROWS = ((1.32, ((0.475, 0.555, 0.7), (0.585, 0.675, 0.3))), (1.48, ((0.475, 0.52, None), (0.55, 0.625, 0.55), (0.645, 0.672, None))),
        (1.66, ((0.478, 0.575, 0.35), (0.605, 0.668, None))), (1.86, ((0.48, 0.505, None), (0.53, 0.64, None))), (2.08, ((0.482, 0.662, None),)))
# What joins them, up the hill: where across at its foot, from, to.
RUNS = ((0.481, 1.36, 1.98), (0.669, 1.36, 1.98), (0.61, 1.36, 1.5), (0.535, 1.52, 1.68), (0.632, 1.7, 1.88), (0.575, 1.9, 2.1))
TEAHOUSE = (0.245, 1.44, 4.0)  # its middle, its front's depth, how large
YARD = (0.23, 0.68, 0.43)      # the wall's ends, and its gate's middle
WALL_LARGE = 1.55
# Greener than the map's: this maze is black at night in the map's own.
MAZE_GREEN = ("#3b6d63", "#558874", "#8ab795")


def group(z):
    """Which of the three lamplight pictures a lamp at that depth is in."""
    return "near" if z < 1.2 else "middle" if z < 1.9 else "far"


def on(part, z, sink=0.0):
    x, y = spot(part, z)
    return x, y, float(hill.GROUND.heights([[x]], [[y]])[0, 0]) - sink


class Garden:
    """The planting, with the lamps of one depth burning (`lit`) or none;
    `lamps` holds where those burn, how strongly."""

    def __init__(self, lit=None):
        self.lit, self.lamps = lit, []

    def burn(self, which, at, power):
        if which == self.lit:
            self.lamps.append((at, power))

    def lanterns(self):
        for i, (part, z, tall) in enumerate(LANTERNS):
            k = tall * UNIT / 0.665
            x, y, up = on(part, z)
            kit.stand(lantern(group(z) == self.lit, i), (x, y, up), k, 0.3 * (i % 3), THING)
            self.burn(group(z), (x, y - 0.46 * k, up + 0.46 * k), 6.5 * k * k)

    def strings(self):
        for i, (a, b, up, many, which) in enumerate(STRINGS):
            s = Shape(f"garden-string-{i}", i)
            (ax, ay, az), (bx, by, bz) = on(*a), on(*b)
            high = up * UNIT
            for x, y, z in ((ax, ay, az), (bx, by, bz)):
                s.use(wood(0)).tube([(x, y, z - 0.1), (x, y, z + high)], [0.062, 0.048], 9)
                s.box((x, y, z + high * 0.955), (0.42, 0.07, 0.07), 0.01)
                s.use(stone(0)).box((x, y, z + 0.03), (0.28, 0.28, 0.14), 0.02)
            lit = which == self.lit
            paper_lanterns(s, (ax, ay, az + high * 0.95), (bx, by, bz + high * 0.95), 0.24, many, 0.125, lit)
            for j in range(many):
                u = (j + 0.7) / (many + 0.4)
                self.burn(which, (ax + (bx - ax) * u, ay + (by - ay) * u - 0.25, high * 0.95 - 0.24 * 4 * u * (1 - u) - 0.15), 5.0)
            kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def houses(self):
        part, z, k = TEAHOUSE
        lit = self.lit == "middle"
        x, y, up = on(part, z)
        kit.stand(teahouse(lit, 2), (x, y + 0.23 * k, 0.02), k, 0, THING)
        for side in (-0.6, -0.2, 0.2, 0.6):
            self.burn("middle", (x + side * k, y - 0.45 * k, 0.20 * k), 9.0)
        self.yard(self.lit == "far")

    def yard(self, lit):
        y = CREST * STEP
        k = WALL_LARGE
        middle = spot(YARD[2], CREST)[0]
        kit.stand(gate(), (middle, y, 0.0), 1, 0, THING)
        for end, side in ((spot(YARD[0], CREST)[0], -1), (spot(YARD[1], CREST)[0], 1)):
            start = middle + side * (HALF + PIER)
            spans = round(abs(end - start) / (SPAN * k))
            mesh = yard_wall(lit, f"garden-wall{side}", spans, 0, 5 + side)
            stretch = abs(end - start) / (SPAN * spans)
            kit.stand(mesh, ((start + end) / 2, y + 0.05 * k, 0.0), (stretch, k, k * 1.25), 0, THING)
            for i in range(1, spans + 1):
                self.burn("far", (start + side * i * SPAN * stretch, y - 0.45, 0.62), 3.0)

    def trees(self):
        for i, (part, z, tall, kind) in enumerate(TREES + TREES_BEYOND):
            x, y, up = on(part, z)
            size = tall * UNIT / 1.12
            kit.stand(cloud_tree(f"garden-{kind}-{i}", 70 + i, CROWNS[kind], P.BARK, 1.12, 1.0), (x, y, up - 0.03), size, 0.8 * i, THING)

    def maze(self):
        s = Shape("garden-maze", 7)
        high = HEDGE_HIGH * UNIT
        deep = HEDGE_DEEP * STEP
        for z, spans in ROWS:
            y = z * STEP
            for a, b, eyes in spans:
                x0, x1 = spot(a, z)[0], spot(b, z)[0]
                hedge(s, MAZE_GREEN, x0, x1, y, y + deep, high)
                if eyes is not None:
                    cat_eyes(s, x0 + (x1 - x0) * eyes, y - 0.03, high * 0.52, 1.1)
        for part, z0, z1 in RUNS:
            x = spot(part, z0)[0]
            hedge(s, MAZE_GREEN, x - 24 * UNIT, x + 24 * UNIT, z0 * STEP, z1 * STEP, high * 0.985)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def cats(self):
        for i, (part, z, tall, way) in enumerate(CATS):
            kit.stand(topiary_cat(i), on(part, z), tall * UNIT / 0.69, 0.25 * way, THING, way < 0)

    def pond(self):
        x, y, a, b = hill.POND
        s = Shape("garden-pond", 9)
        r = s.rnd
        for i in range(46):
            t = i / 46 * 2 * math.pi
            s.use(stone(i % 2)).ball((x + a * 1.02 * math.cos(t), y + b * 1.02 * math.sin(t), 0.0), r.uniform(0.13, 0.22), (1.35, 1, 0.62), 2, 0.3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        for i, (u, v, k) in enumerate(((-0.45, -0.45, 1.2), (0.30, -0.62, 1.1), (0.10, 0.25, 1.0), (0.62, 0.05, 1.1))):
            kit.stand(lily_pan(i + 1), (x + u * a, y + v * b - 0.6, hill.POND_LEVEL), (k, k * 0.8, k), 0, THING)
        k = a * 1.0 / 0.80
        kit.stand(drum_bridge(3), (x, y + 0.42 * b, 0.0), (k, 1.9, 1.75), 0, THING)

    def beds(self):
        r = np.random.default_rng(645)
        shapes = [flowers(60 + i, tones, "#4f8068") for i, tones in enumerate((P.MOONFLOWERS, P.MOONFLOWERS[:2], ("#f2b6e4", "#ffd98a", "#dfe4ff")))]
        s = Shape("garden-beds", 4)
        for part, z, wide in BEDS:
            x, y, up = on(part, z)
            a, b = wide * UNIT, wide * UNIT * 0.62
            for i in range(22):
                t = i / 22 * 2 * math.pi
                s.use(stone(i % 2)).ball((x + a * math.cos(t), y + b * math.sin(t), up), 0.085, (1.35, 1, 0.7), 2, 0.3)
            for _ in range(60):
                q, t = math.sqrt(r.random()) * 0.88, r.uniform(0, 2 * math.pi)
                kit.stand(shapes[int(r.integers(3))], (x + a * q * math.cos(t), y + b * q * math.sin(t), up), float(r.uniform(1.5, 2.2)), float(r.uniform(0, 6)), LITTLE)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def shrubs(self):
        r = np.random.default_rng(646)
        shapes = [shrub(i) for i in range(4)]
        for i in range(74):  # wild along the crest, but before the wall
            part = -0.01 + i / 73 * 1.02
            if not 0.225 < part < 0.685:
                kit.stand(shapes[i % 4], on(part, CREST - 0.02 - 0.06 * float(r.random())), float(r.uniform(1.9, 3.6)), float(r.uniform(-1, 1)), THING)
        placed = 0
        while placed < 24:
            part, z = float(r.random()), 1.08 + 1.2 * float(r.random())
            x, y = spot(part, z)
            clear = hill.off_the_way(np.array([x]), np.array([y]))[0] > 0.6 and hill.out_of_pond(np.array([x]), np.array([y]))[0] > 1.6
            in_maze, in_house = 0.455 < part < 0.70 and 1.25 < z < 2.2, 0.12 < part < 0.37 and 1.36 < z < 1.75
            by_lamp = any(abs(part - p) < 0.025 and abs(z - d) < 0.2 for p, d, _ in LANTERNS)
            by_other = any(abs(part - p) < 0.045 and abs(z - d) < 0.22 for p, d, _ in BEDS) or any(abs(part - p) < 0.035 and z < d + 0.05 for p, d, _, _ in CATS)
            if clear and not (in_maze or in_house or by_lamp or by_other):
                kit.stand(shapes[placed % 4], on(part, z), float(r.uniform(1.4, 2.4)), float(r.uniform(-1, 1)), THING)
                placed += 1

    def plant(self):
        for what in (self.lanterns, self.strings, self.houses, self.trees, self.maze, self.cats, self.pond, self.beds, self.shrubs):
            what()
        hill.petals([(*spot(part, z), tall * UNIT * 0.30, 60) for part, z, tall, kind in TREES if kind == "cherry"])
