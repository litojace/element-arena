"""Grass over a land: clumps of blades wherever its ground isn't bare."""
import numpy as np

from camera import GROUND
from noise import smooth, to_linear
from terrain import NORTH, SOUTH, grass

F = np.float32


def painted_at(terrain, field, x, y):
    """What a ground picture (or a mask as big as one) holds at some points."""
    h, w = field.shape[:2]
    i = np.clip((y - SOUTH) / (NORTH - SOUTH) * (h - 1), 0, h - 1).astype(int)
    j = np.clip((x - terrain.x0) / (terrain.x1 - terrain.x0) * (w - 1), 0, w - 1).astype(int)
    return field[i, j]


def sow(terrain, paint, bare, worn, count=330_000, tall=1.0, top=336, seed=31, clumps=(0.36, 0.66)):
    """Clumps of grass over everything we can see that isn't `bare` (0 to 1),
    tall along the picture's foot and shorter with distance, in the colours of
    the ground it grows from (`paint`). `worn` keeps the road's verge of long
    grass away; `top` is the furthest row it grows on, and
    `clumps` where between bare and full (0 to 1) the grass thickens."""
    r = np.random.default_rng(seed)
    at = lambda field, x, y: painted_at(terrain, field, x, y)
    x = r.uniform(0, terrain.width, count).astype(F)
    row = 800 - (800 - top) * r.random(count) ** 1.35  # more of it near us
    y = GROUND.y_at(row).astype(F)
    near = smooth(420, 774, row)
    clump = at(terrain.noise(bare.shape, 0.55, 71, 4), x, y)
    keep = r.random(count) < smooth(*clumps, clump) * (1 - at(bare, x, y)) + 0.05 * near * (at(bare, x, y) < 0.5)
    gap = np.abs(y - terrain.road_y(x)) - terrain.road_half(x)
    keep |= (r.random(count) < 0.55) & (gap > 0.04) & (gap < 0.34) & (clump > 0.42) & (at(worn, x, y) < 0.5)
    x, y, near, clump = x[keep], y[keep], near[keep], clump[keep]
    long = (0.035 + 0.115 * near) * (0.6 + 0.9 * clump) * r.uniform(0.7, 1.35, len(x)) * tall
    grass("grass", np.stack([x, y], -1), terrain.ground(x, y), long, to_linear(at(paint, x, y)), seed + 1)
