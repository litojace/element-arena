"""A terrace a road ends on: the land that drops away round it, and the steps
up to it."""
from dataclasses import dataclass

import numpy as np

from camera import GROUND
from noise import smooth


@dataclass(frozen=True)
class Terrace:
    west: float   # where it begins
    back: float   # its far and near edges
    front: float
    under: float  # how high the land lies before its near wall


OVER_WALL = 1.92  # how high in the picture the land behind the far wall reaches
STEPS = 0.22  # how far under the terrace the road comes to its steps


def sink(t, z, x, y, rough):
    """The heights `z` with the land brought down to the terrace's steps, further
    down before its wall, and out of sight under it."""
    z = z - STEPS * smooth(t.west - 1.7, t.west - 0.35, x)
    z += (t.under + STEPS) * smooth(t.west - 2.4, t.west - 0.1, x) * smooth(-0.9, -2.1, y)
    z = np.where((x > t.west + 0.05) & (y <= t.back), np.where(y < t.front + 0.1, t.under + (rough - 0.5) * 0.10, -0.75), z)
    away = np.clip(y - 6.4, 0, None)
    z = z - away * GROUND.sin / GROUND.cos * 0.97
    # the land behind comes down to just over the wall's top as it nears it:
    # higher it would end there in a cliff, lower the far picture's foot shows
    wall_top = (OVER_WALL - y * GROUND.sin) / GROUND.cos
    return np.where(y > t.back, z + (np.minimum(z, wall_top) - z) * smooth(t.west - 0.75, t.west + 0.05, x), z)


def bed(s, t, x1, joint, wall):
    """What the terrace's slabs lie on, and the core of its far wall, `wall`
    high: the sky would show through their joints."""
    x0, y0, y1 = t.west + 0.05, t.front + 0.15, t.back + 0.20
    s.use(joint).box(((x0 + x1) / 2, (y0 + y1) / 2, -0.17), (x1 - x0, y1 - y0, 0.30), 0.01)
    s.box(((x0 + x1) / 2, t.back + 0.12, wall / 2 - 0.02), (x1 - x0, 0.08, wall), 0.01)


def climb(s, t, y, half, stone):
    """Three steps up from the road between two low walls; `stone(n)` is what
    they are cut from, 2 the palest."""
    for i in range(3):
        s.use(stone(2 - i)).box((t.west - 0.44 + 0.17 * i, y, -0.22 + 0.075 * i - 0.26), (0.36, 2 * half, 0.60), 0.016)
    for side in (-1, 1):
        s.use(stone(1)).box((t.west - 0.29, y + side * (half + 0.06), -0.32), (0.68, 0.16, 0.66), 0.018)
        s.use(stone(2)).box((t.west - 0.29, y + side * (half + 0.06), 0.02), (0.74, 0.21, 0.05), 0.012)
