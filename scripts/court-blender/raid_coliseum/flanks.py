"""The fallen part of the side walls: stretches that still stand two courses
high, big stones turned and tipped as they came down, and some half sunk."""
import math

import courtkit  # noqa: F401
from dataclasses import replace
from mathutils import Matrix

from . import palette as P
from .flank_plan import SIDES
from .masonry import SQUASH, at, course
from .stands import PLAIN, ROUGH

# They frame the floor and leave the light to it: a dull rim, no bright one.
WEATHERED = replace(ROUGH, lip=0.4)
PLINTH = 9         # how far the foot course comes out of the wall (px)


def laid(name, x, way, s, seed):
    """Two courses still in place on a foot course that comes out toward the
    floor: its shaded top and side are the wall's inner face."""
    course(name + "-foot", x, s.front, s.wide, s.deep / SQUASH, 0, s.high * 0.42, P.RISER, shares=(3, 2), seed=seed, cut=PLAIN)
    x, wide = x + way * PLINTH / 2, s.wide - PLINTH
    course(name + "-low", x, s.front - 1.5, wide, (s.deep - 2) / SQUASH, s.high * 0.42, s.high * 0.72, P.RISER, shares=(2, 3), seed=seed + 4, cut=PLAIN)
    for row in range(2):
        deep = s.deep / 2 - 1.5
        # The near half of the top course has lost a stone.
        shares, off = ((2, 3), 0) if row else ((1,), way * wide * 0.14)
        course(f"{name}-top{row}", x + off, s.front - 2 - row * (deep + 1), wide * (1 if row else 0.72), deep / SQUASH, s.high * 0.70, s.high, P.FLANK, shares=shares, seed=seed + 8 + 3 * row, cut=WEATHERED)


def tip(parts, x, y, way, angle):
    """Lean them toward the floor, about their inner edge on the ground."""
    pivot = Matrix.Translation(at(x, y))
    turn = pivot @ Matrix.Rotation(-way * angle, 4, "Y") @ pivot.inverted()
    for part in parts:
        part.matrix_world = turn @ part.matrix_world


def stand():
    for way, lumps in SIDES.items():
        for k, s in enumerate(lumps):
            name, x, seed = f"flank{way}-{k}", s.middle(way), 2400 + 300 * (way > 0) + 20 * k
            if s.laid:
                laid(name, x, way, s, seed)
                continue
            # Its sides are the older, darker stone; only the top is bleached.
            parts = course(name, x, s.front - s.deep * 0.5 * (1 - math.cos(s.turn)), s.wide, s.deep / SQUASH, -4, s.high, P.FLANK_OLD if k % 2 else P.FLANK, turn=s.turn, seed=seed, cut=WEATHERED)
            if s.tip:
                tip(parts, x - way * s.wide / 2, s.front, way, s.tip)
