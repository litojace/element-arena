"""A roof close to: rows of clay tiles with rounded ends, each row lying on
the one below it, a few tiles older and a few gone. (houses.gable_roof is the
trail map's, for roofs the size of a thumbnail: its tiles are square.)"""
import math

import trailkit  # noqa: F401
import kit

ROUND = 7          # points along a tile's rounded end
OLDER, GONE = 0.13, 0.02


def tile_shape(wide, long):
    """Its outline, the rounded end down."""
    drop, half = wide * 0.42, wide / 2
    end = [(-half * math.cos(math.pi * i / ROUND), -long / 2 + drop * (1 - math.sin(math.pi * i / ROUND))) for i in range(ROUND + 1)]
    return end + [(half, long / 2), (-half, long / 2)]


def tiled_roof(s, size, make, older, gone=GONE):
    """Over a house of this `Size`, its ridge along x. `older`: the paint of
    the darker tiles; `gone`: how many are missing."""
    z0, half = size.wall, size.deep / 2
    reach, slope = size.wide / 2 + size.eaves, math.hypot(half, size.roof)
    ny, nz, steep = size.roof / slope, half / slope, math.atan2(half, size.roof)

    def on(side, v, up):
        """`v` of the way up a slope, `up` from it: (y, z)."""
        return side * half * (1 - v) + side * ny * up, z0 + size.roof * v + nz * up

    s.use(make.wall)
    for sx in (-1, 1):
        x = sx * (size.wide / 2 - 0.012)
        s.add([(x, -half, z0), (x, half, z0), (x, 0, z0 + size.roof)], [(0, 1, 2) if sx > 0 else (2, 1, 0)])
    s.use(make.trim)
    foot = -size.eaves / slope
    for side in (-1, 1):  # the boards the tiles lie on, and one along each gable
        s.sheet([[(x, *on(side, v, 0.006)) for x in (-reach, reach)] for v in (foot, 1.0)], smooth=False, both=True)
        for sx in (-1, 1):
            s.tube([(sx * reach, *on(side, v, 0.004)) for v in (foot, 1.0)], 0.017, 6)
    wide, show = make.tile
    rows, cols = max(3, round((slope + size.eaves) / show)), max(4, round(2 * reach / wide))
    wide, show = 2 * reach / cols, (slope + size.eaves) / rows
    outline = tile_shape(wide - 0.007, show * 1.7)
    for side in (-1, 1):
        for j in range(rows):
            v = foot + (j + 0.62) / rows * (1 - foot)
            for i in range(cols + j % 2):
                x = -reach + (i + (0 if j % 2 else 0.5)) * wide
                x = max(-reach + wide * 0.35, min(reach - wide * 0.35, x))
                up, askew, luck = 0.026 + s.rnd.uniform(0, 0.006), s.rnd.uniform(-0.035, 0.035), s.rnd.random()
                if luck < gone and 0 < j < rows - 1:
                    continue
                s.use(older if luck > 1 - OLDER else make.roof)
                s.move((x, *on(side, v, up)), (-steep - 0.13, askew, 0 if side < 0 else math.pi))
                s.slab(outline, -0.010, 0.010)
    s.move()
    s.use(make.ridge)
    n = max(4, round(2 * reach / 0.15))
    for i in range(n):
        s.tube([(-reach + 2 * reach * (i + u) / n, 0, z0 + size.roof + 0.024 + 0.009 * u) for u in (0.0, 1.08)], 0.034, 9)
