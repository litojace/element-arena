"""Leaves, one at a time."""
import math

import comickit  # noqa: F401
import numpy as np
from mathutils import Vector


def broad_leaf(s, foot, out, long):
    """A broad leaf that arches over, folded a little along its rib."""
    side = Vector((-out.y, out.x, 0))
    rows = []
    for t in np.linspace(0, 1, 14):
        mid = foot + out * (long * t * 0.92) + Vector((0, 0, long * (0.42 * t - 0.75 * t * t)))
        half = long * 0.34 * math.sin(math.pi * min(1, 0.05 + t * 0.95)) ** 0.75
        rows.append([tuple(mid + side * (half * v) + Vector((0, 0, 0.22 * half * abs(v) ** 1.3))) for v in (-1, -0.66, -0.33, 0, 0.33, 0.66, 1)])
    s.sheet(rows, both=True)


def leaf_to_us(s, foot, way, long, wide=0.30):
    """A leaf that shows us its face: from `foot`, `way` the angle it points
    in the drawing (0 to the right, against a clock's hands), folded along its
    rib, its tip nodding toward us."""
    c, n = math.cos(way), math.sin(way)
    rows = []
    for t in np.linspace(0, 1, 14):
        half = long * wide * math.sin(math.pi * min(1, 0.04 + 0.96 * t)) ** 0.7
        rows.append([(foot[0] + c * long * t - n * half * v, foot[1] - long * (0.10 * t + 0.16 * t * t) - 0.35 * half * abs(v), foot[2] + n * long * t + c * half * v) for v in (-1, -0.66, -0.33, 0, 0.33, 0.66, 1)])
    s.sheet(rows, both=True)
