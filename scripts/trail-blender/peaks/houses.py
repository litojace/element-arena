"""The Peaks' houses: rubble walls, steep bright roofs, candles run down on
their chimneys."""
import math

import houses
from houses import Make, Size
from kit import Shape, hue, timber

from . import palette as P


def make(roof, door, lit=False):
    col, dark = P.ROOFS[roof]
    glass = hue("#ffc860", second="#ffe7a0", glow=0.9, worn=0, vary=0) if lit else hue("#5d5474", second="#8a7ea0", rough=0.2, mottle=0.1, worn=0, vary=0)
    return Make(wall=hue("#b3a19e", second="#cfbdb0", blocks=(0.13, 0.075, P.JOINT, 0), mottle=0.24, grain=10, bump=0.6, worn=0.35, vary=0.03), trim=timber(P.WOOD, P.WOOD_DARK),
                roof=hue(col, second=dark, mottle=0.16, worn=0.4, vary=0.03), ridge=hue(dark, second=col, mottle=0.1, worn=0.4, vary=0.02), door=timber(door, P.WOOD_DARK), glass=glass, boards=0)


def stack(s, x, y, z, tall, candles):
    """A stone chimney with a few burnt-down candles on it."""
    houses.chimney(s, x, y, z, tall, hue("#a8928f", second="#c4afa4", blocks=(0.07, 0.045, P.JOINT, 0), mottle=0.2, vary=0), hue(P.STONE_DARK, worn=0.4, vary=0), 0.13)
    wax = hue(P.WAX, second=P.WAX_LIT, rough=0.45, worn=0.1, vary=0)
    for i in range(candles):
        h = 0.05 + 0.03 * (i % 2)
        at = (x + (i - (candles - 1) / 2) * 0.055, y - 0.02 * (i % 2), z + tall + 0.015)
        s.use(wax).lathe([(0.024, 0), (0.021, 0.02), (0.020, h), (0.004, h - 0.004)], 10, at, close=False)
        s.use(hue("#3a2a2c", worn=0, vary=0)).tube([(at[0], at[1], at[2] + h - 0.01), (at[0] + 0.004, at[1], at[2] + h + 0.018)], 0.004, 4)


def corner_stones(s, size):
    """Paler dressed stone up the near corners."""
    for sx in (-1, 1):
        for i in range(round(size.wall / 0.09)):
            w = 0.11 if i % 2 else 0.075
            s.use(hue(P.STONE_LIT, second="#e2d2c2", mottle=0.14, worn=0.4, vary=0)).box((sx * (size.wide / 2 - w / 2 + 0.012), -size.deep / 2 - 0.004, 0.045 + i * 0.09), (w, 0.036, 0.080), 0.010)


def rust_house(seed, lit=False):
    """Its gable to the road."""
    size, m = Size(0.92, 0.80, 0.56, 0.56, gable=True), make("rust", "#c98a4e", lit)
    s = houses.house(Shape("rustHouse", seed), size, m)
    corner_stones(s, size)
    houses.door(s, size, m, -0.04, 0.19, 0.34, arch=True)
    houses.window(s, size, m, 0.28, 0.30, 0.13, 0.16)
    houses.window(s, size, m, 0.0, 0.76, 0.13, 0.15)
    stack(s, 0.27, 0.12, 0.72, 0.52, 2)
    return s.mesh()


def hearth_house(seed):
    """The first hearth alight: light in its windows and out of its door."""
    size, m = Size(0.92, 0.80, 0.56, 0.56, gable=True), make("rust", "#c98a4e", True)
    s = houses.house(Shape("hearthHouse", seed), size, m)
    corner_stones(s, size)
    f = -size.deep / 2
    s.use(timber(P.WOOD, P.WOOD_DARK)).box((-0.04, f - 0.012, 0.19), (0.27, 0.05, 0.42), 0.010)
    s.use(hue("#ffb646", second="#ffe08a", glow=1.1, worn=0, vary=0)).box((-0.04, f - 0.034, 0.18), (0.20, 0.016, 0.35), 0.004)
    s.move((-0.145, f - 0.045, 0.0), (0, 0, -0.9))
    s.use(timber("#c98a4e", P.WOOD_DARK)).box((-0.095, 0, 0.18), (0.19, 0.026, 0.35), 0.006)
    s.move()
    houses.window(s, size, m, 0.28, 0.30, 0.13, 0.16)
    houses.window(s, size, m, 0.0, 0.76, 0.13, 0.15)
    stack(s, 0.27, 0.12, 0.72, 0.52, 2)
    return s.mesh()


def slate_house(seed, lit=False):
    size, m = Size(1.00, 0.66, 0.60, 0.46), make("slate", "#c9492f", lit)
    s = houses.house(Shape("slateHouse", seed), size, m)
    corner_stones(s, size)
    houses.door(s, size, m, -0.02, 0.18, 0.34)
    for u in (-0.31, 0.29):
        houses.window(s, size, m, u, 0.33, 0.15, 0.18, shutters=timber("#7a86b0", P.WOOD_DARK))
    stack(s, 0.30, 0.05, 0.86, 0.36, 2)
    stack(s, -0.28, 0.05, 0.86, 0.30, 1)
    return s.mesh()


def honey_house(seed, lit=False):
    size, m = Size(1.00, 0.66, 0.60, 0.44), make("honey", "#8f5a34", lit)
    s = houses.house(Shape("honeyHouse", seed), size, m)
    corner_stones(s, size)
    houses.door(s, size, m, 0.24, 0.18, 0.34)
    for u in (-0.30, -0.04):
        houses.window(s, size, m, u, 0.33, 0.14, 0.17, box="#f08a5a")
    stack(s, -0.26, 0.05, 0.86, 0.34, 3)
    return s.mesh()


def plum_house(seed, lit=False):
    size, m = Size(0.96, 0.64, 0.54, 0.44), make("plum", "#c98a4e", lit)
    s = houses.house(Shape("plumHouse", seed), size, m)
    houses.door(s, size, m, -0.22, 0.18, 0.33)
    for u in (0.06, 0.32):
        houses.window(s, size, m, u, 0.31, 0.14, 0.17)
    stack(s, 0.24, 0.05, 0.80, 0.34, 2)
    return s.mesh()
