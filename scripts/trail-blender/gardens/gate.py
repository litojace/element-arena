"""The Lantern Yard's gate with the wall on both sides, and Inkpurr up on its
ridge."""
from kit import Shape, hue

from . import palette as P
from .inkpurr import inkpurr
from .masonry import courses, ivy, lantern_post, pillar, stone, stone_lantern, swept_roof, trim, wood

WALL = 0.66


def gate(lit):
    s = Shape("yardGate")
    for side in (-1, 1):
        a, b = sorted((side * 0.62, side * 2.20))
        courses(s, a, b, 0.05, WALL, rows=5)
        ivy(s, side * 1.02, -0.09, WALL + 0.02, 0.40, 0.44)
        for x in (1.42, 2.20):
            pillar(s, side * x, 0.05, 0.82, lit, 0.15)
    # the doors in their posts
    s.use(stone(1)).box((0, 0.0, 0.0), (1.50, 0.62, 0.10), 0.02)
    for i in range(8):
        s.use(wood(1)).box((-0.4025 + i * 0.115, -0.02 - 0.006 * (i % 2), 0.64), (0.108, 0.06, 1.20), 0.008)
    for z in (0.26, 0.62, 1.00):
        s.use(hue("#4a4378", rough=0.5, metal=0.5, worn=0.4)).box((0, -0.066, z), (0.90, 0.020, 0.055), 0.006)
        for i in range(8):
            s.use(trim()).ball((-0.4025 + i * 0.115, -0.080, z), 0.017, (1, 0.7, 1), 2)
    for sx in (-1, 1):
        s.use(trim()).lathe([(0.040, -0.008), (0.052, 0.0), (0.040, 0.008)], 18, (sx * 0.075, -0.09, 0.80), close=False)
        s.use(wood(0)).box((sx * 0.55, 0.0, 0.66), (0.18, 0.24, 1.34), 0.016)
        s.use(trim()).box((sx * 0.55, 0.0, 0.12), (0.20, 0.26, 0.07), 0.008)
    s.use(wood(1)).box((0, 0.0, 1.32), (1.56, 0.20, 0.13), 0.014)
    s.use(wood(0)).box((0, 0.0, 1.42), (1.36, 0.34, 0.08), 0.012)
    swept_roof(s, (0, 0.0, 1.46), 1.00, 0.44, (0.56, 0.05), 0.40, lift=0.10, rib=0.075)
    for x, z, k, flip, up in ((-1.42, 1.02, 0.36, 1, False), (1.42, 1.02, 0.36, -1, True), (-1.80, WALL + 0.11, 0.30, 1, False)):
        inkpurr(s, (x, 0.05, z), k, flip, up)
    inkpurr(s, (0, 0.0, 1.885), 0.86, 1)
    for side in (-1, 1):
        lantern_post(s, (side * 0.98, -0.36, 0.0), 1.16, lit)
        stone_lantern(s, (side * 1.80, -0.38, 0.0), 0.95, lit)
    return s.mesh()


# Its lamps, as props.LAMPS has the others': (x, y, z) at size 1, and power.
LAMPS = tuple(((side * x, y, z), power) for side in (-1, 1)
              for x, y, z, power in ((0.98, -0.74, 0.80, 12.0), (1.80, -0.62, 0.38, 4.5), (1.42, -0.30, 0.41, 1.2), (2.20, -0.30, 0.41, 1.2)))
