"""Small things any land may have standing about: crates, barrels, boats."""
import math

from kit import TAU, Shape, hue, timber

IRON = dict(second="#77645a", rough=0.5, metal=0.5, worn=0.3)


def iron():
    return hue("#5b5560", **IRON)


def gold():
    return hue("#f2c14a", rough=0.35, metal=0.5, worn=0.4)


def rope(col="#c9a871"):
    return hue(col, second="#8f7048", grain=40, worn=0.1)


def crate(seed, wood="#b98a58", size=0.32):
    s = Shape("crate", seed)
    h = size / 2
    for k in range(4):
        z = (k + 0.5) * size / 4
        s.use(timber(wood)).box((0, 0, z), (size - 0.02, size - 0.02, size / 4 - 0.008), 0.004)
    s.use(timber("#8f6440"))
    for x in (-h, h):
        for y in (-h, h):
            s.box((x * 0.96, y * 0.96, h), (0.04, 0.04, size), 0.006)
    for z in (0.02, size - 0.02):
        s.box((0, -h, z), (size, 0.03, 0.04), 0.005)
        for sx in (-1, 1):
            s.box((sx * h, 0, z), (0.03, size, 0.04), 0.005)
    a = math.atan2(size - 0.06, size - 0.06)
    s.box((0, -h, h), (size * 1.2, 0.022, 0.038), 0.005, (0, a, 0))
    s.box((0, 0, size + 0.004), (size * 0.98, size * 0.98, 0.018), 0.005)
    return s.mesh()


def barrel(seed, wood="#a9744a", tall=0.36, r=0.135):
    s = Shape("barrel", seed)
    prof = lambda u: r * (0.82 + 0.20 * math.sin(math.pi * u))
    for i in range(14):
        a0, a1 = i * TAU / 14 + 0.02, (i + 1) * TAU / 14 - 0.02
        s.use(timber((wood, "#956340")[i % 2]))
        s.sheet([[(prof(u) * math.cos(a), prof(u) * math.sin(a), tall * u) for a in (a0, (a0 + a1) / 2, a1)] for u in [k / 8 for k in range(9)]], smooth=False)
    s.use(timber("#8f6440")).lathe([(r * 0.80, tall - 0.02), (0.005, tall - 0.018)], 20, close=False)
    s.lathe([(r * 0.80, tall - 0.02), (r * 0.80, tall + 0.004), (r * 0.86, tall + 0.004)], 24, close=False)
    s.use(iron())
    for u in (0.10, 0.30, 0.70, 0.90):
        s.lathe([(prof(u) + 0.002, tall * u - 0.012), (prof(u) + 0.008, tall * u - 0.010), (prof(u) + 0.008, tall * u + 0.010), (prof(u) + 0.002, tall * u + 0.012)], 24, close=False)
    return s.mesh()


def hull(s, long, wide, deep, band, wood="#cda271", planks=5, at=(0, 0, 0), faded="#e9d9bd", worn=0.5, paint=None):
    """A clinker boat along x, its keel at `at`: laid planks, a painted top
    strake (`band`, `faded` and `worn` by the years), ribs and thwarts. `paint`: a color over all
    its other planks."""
    N = 25

    def half(u):
        return wide / 2 * max(0.02, 1 - abs(u) ** 2.6) ** 0.8

    def sheer(u):
        return deep * (1 + 0.55 * abs(u) ** 2.4)

    def point(u, v, side, out=0.0):
        y = (half(u) * math.sin(v * math.pi / 2) ** 0.75 + out) * side
        z = sheer(u) * (1 - math.cos(v * math.pi / 2)) ** 0.85 + deep * 0.5 * abs(u) ** 5 * (1 - v)
        return (at[0] + u * long / 2 * (0.90 + 0.10 * v), at[1] + y, at[2] + z)

    us = [i / (N - 1) * 2 - 1 for i in range(N)]
    for side in (-1, 1):
        for p in range(planks):
            v0, v1 = p / planks, (p + 1) / planks + 0.03
            s.use(hue(band, second=faded, mottle=0.12, worn=worn) if p == planks - 1 else hue(paint, mottle=0.06, bump=0.1, worn=0, vary=0) if paint else timber((wood, "#b98b5c")[p % 2], "#8d6844"))
            rows = [[point(u, v0, side, 0.010) for u in us], [point(u, min(1, v1), side, 0.018) for u in us]]
            s.sheet(rows if side < 0 else rows[::-1], smooth=False)
        s.use(timber("#b88c60", "#8d6844"))
        inner = [[point(u, v, side, -0.012) for u in us] for v in (0, 0.35, 0.7, 1)]
        s.sheet(inner[::-1] if side < 0 else inner, smooth=False)
        s.tube([point(u, 1, side, 0.004) for u in us], 0.014, 6)
    s.use(timber("#d8b080", "#a77d52"))
    for u in (-0.45, 0.0, 0.45):
        s.box((at[0] + u * long / 2, at[1], at[2] + deep * 0.72), (0.07, half(u) * 1.86, 0.016), 0.004)
    s.use(timber("#8f6440"))
    for u in (-1, 1):
        s.tube([point(u, 0, 1), point(u, 0.6, 0), point(u, 1.0, 0)], 0.018, 6)


def rowboat(seed, band="#e07a5f", long=0.88):
    s = Shape("rowboat", seed)
    hull(s, long, 0.30, 0.15, band)
    s.use(timber("#d3a772"))
    s.tube([(-0.30, -0.06, 0.15), (0.26, 0.05, 0.16)], 0.010, 6)
    s.box((0.30, 0.056, 0.165), (0.14, 0.045, 0.008), 0.003, (0, 0, 0.19))
    return s.mesh()


def lantern_glass(col="#ffd27a", glow=1.6):
    return hue(col, rough=0.3, glow=glow, mottle=0.05, worn=0, vary=0)
