"""What the open screen looks out on: raked gravel, a stone lantern with a
sparrow on its roof, a cherry in blossom, a bamboo fence, the far peak. Far
things are placed by where they show, `away` from us."""
import math

import comickit  # noqa: F401
import kit
import nature
import numpy as np
from birds import songbird
from gardens.masonry import stone_lantern
from kinds import GROUND, THING
from kit import Shape, hue
from room import EYE, FOCAL, HORIZON, MIDDLE, UNIT, WALL

from . import palette as P
from .shell import GARDEN

OPENING = (GARDEN["x0"] + GARDEN["x1"]) / 2  # places across are measured from its middle
GROUND_Z = -0.30
BLOSSOM = ("#e58fae", "#f4b3c8", "#fcd8e2")
LANTERN, LANTERN_AWAY, LANTERN_SIZE = 4.0, 21.0, 1.9
ROOF_TOP = 0.665  # stone_lantern's own height at size 1


def _x(aside, away):
    return (OPENING + aside - MIDDLE) / FOCAL * away


def _z(row, away):
    return EYE - (row - HORIZON) / FOCAL * away


def grounds():
    s = Shape("gravel", 1).use(hue("#bfb59b", second="#aea388", mottle=0.08, grain=50, bump=0.4, worn=0, vary=0))
    ys = np.linspace(WALL + 0.5, 27, 170)  # raked across, in low ridges
    s.sheet([[(x, y, GROUND_Z + 0.035 * math.sin(y * 9)) for x in (0.5, 9)] for y in ys])
    s.use(hue("#8fbd6a", second="#79a95a", mottle=0.14, grain=30, bump=0.4, worn=0, vary=0))
    s.sheet([[(x, y, GROUND_Z + 0.02 + 0.10 * max(0, (y - 27) / 60)) for x in (0.5, 40)] for y in (27, 40, 60, 88)])
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    s = Shape("veranda", 2).use(P.cedar())
    for k in range(4):
        s.box((_x(0, 10), WALL + 0.20 + k * 0.17, -0.02), (3.2, 0.16, 0.05), 0.008)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def fence():
    away = 30.0
    s = Shape("fence", 3)
    unit = away / FOCAL
    for k, u in enumerate(np.arange(-105, 110, 9.0)):
        s.use(hue(("#c9b36c", "#bda55e", "#d3bf7c")[k % 3], second="#a18a49", mottle=0.1, worn=0.1, vary=0))
        s.tube([(_x(u, away), away, GROUND_Z), (_x(u, away), away, _z(367, away))], 3.6 * unit, 10)
    s.use(P.dark())
    for row in (378, 398):
        s.box((_x(0, away), away - 5 * unit, _z(row, away)), (240 * unit, 4 * unit, 5 * unit), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for k, (u, size) in enumerate(((-78, 2.9), (-30, 2.3), (60, 3.1))):
        kit.stand(nature.bush(k, ("#4c7f4b", "#6b9f59", "#93c274")), (_x(u, 28), 28.4, GROUND_Z), size, k * 1.3, THING)


def lantern():
    at = (_x(LANTERN, LANTERN_AWAY), LANTERN_AWAY, GROUND_Z)
    s = Shape("stone-lantern", 4)
    stone_lantern(s, at, LANTERN_SIZE, True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    # The sparrow stands on the knob at the roof's top.
    top = GROUND_Z + ROOF_TOP * LANTERN_SIZE
    row = HORIZON - (top - EYE) / LANTERN_AWAY * FOCAL
    songbird("sparrow", OPENING + LANTERN, row, -(LANTERN_AWAY - WALL) / UNIT, ("#a8754a", "#8c5c38"), "#f3e6cc", "#7c5134", size=0.62)


def cherry():
    away = 24.0
    tree = nature.cloud_tree("cherry", 8, BLOSSOM, "#6b4a3c", 1.12, 1.15, 11)
    kit.stand(tree, (_x(52, away), away, GROUND_Z), 3.15, 2.2, THING)


def far_land():
    for k, (u, row, away, wide, tall, colour, second) in enumerate(((-45, 352, 74, 8, 3.4, "#83b98a", "#73a97c"), (62, 346, 82, 9, 4.2, "#93c49a", "#82b48b"))):
        s = Shape(f"garden-hill{k}", k).use(hue(colour, second=second, worn=0, vary=0, bump=0.1, mottle=0.15, grain=3))
        s.ball((0, 0, 0), 1, (wide, 6, tall), 5)
        kit.stand(s.mesh(), (_x(u, away), away, _z(row, away) - tall), index=GROUND)
    away = 92.0
    foot, top = _z(362, away), _z(262, away)
    tall = top - foot
    s = Shape("peak", 5)
    n = 72
    ring = lambda t: [(1.05 + 9.6 * t ** 1.55) * (1 + 0.035 * t * math.sin(a * 7) + 0.02 * t * math.sin(a * 13 + 1)) for a in np.linspace(0, math.tau, n + 1)]
    line = lambda a: 0.36 + 0.09 * math.sin(a * 6) + 0.05 * math.sin(a * 11 + 2)  # where the snow ends
    turn = np.linspace(0, math.tau, n + 1)
    face = lambda ts: [[(q * math.cos(a), q * math.sin(a) * 0.5, tall * (1 - t(a))) for a, q in zip(turn, (ring(t(a))[i] for i, a in enumerate(turn)))] for t in ts]
    snow = [lambda a, k=k: k * line(a) for k in np.linspace(0, 1, 8)]
    rock = [lambda a, k=k: line(a) + k * (1 - line(a)) for k in np.linspace(0, 1, 12)]
    s.use(hue("#f6f9fc", worn=0, vary=0, mottle=0.03, bump=0.05)).sheet(face(snow)[::-1])
    s.use(hue("#7393b8", second="#6385ae", worn=0, vary=0, mottle=0.08, bump=0.1, grain=5)).sheet(face(rock)[::-1])
    kit.stand(s.mesh(), (_x(-24, away), away, foot), index=GROUND)


def build():
    for thing in (grounds, fence, lantern, cherry, far_land):
        thing()
