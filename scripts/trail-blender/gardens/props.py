"""The Gardens' things, as its layout names them
(trail/paint/gardens/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

import nature
import things
from kit import TAU, Shape, hue
from nature import leafy, leaves


from . import palette as P
from .inkpurr import inkpurr
from .masonry import (courses, flame, ivy, lantern_post, paper_lanterns, pillar, stone, stone_lantern, swept_roof, trim, wood)


# ---- the quay's houses
def plaster():
    return hue(P.WALL, second=P.WALL_LIT, mottle=0.10, worn=0.3, vary=0.02)


def screen(s, x, y, z, wide, tall, lit, bars=3):
    """A paper screen in its frame, a light behind it."""
    s.use(flame(lit, power=1.0)).box((x, y, z), (wide, 0.014, tall), 0.001)
    s.use(wood(0))
    for i in range(bars + 1):
        u = i / bars - 0.5
        s.box((x + u * wide, y - 0.010, z), (0.016 if i in (0, bars) else 0.009, 0.018, tall), 0.002)
    rows = max(2, round(tall / 0.085))
    for j in range(rows + 1):
        v = j / rows - 0.5
        s.box((x, y - 0.010, z + v * tall), (wide + 0.016, 0.018, 0.016 if j in (0, rows) else 0.009), 0.002)


def storey(s, w, d, z, h, bays, lit, y=0.0, cloth=None):
    """One floor: dark posts, plaster between them, and across its front the
    `bays`: "s" a screen, "d" the door with its cloth, "w" a wall."""
    s.use(plaster()).box((0, y, z + h / 2), (w - 0.03, d - 0.03, h), 0.004)
    f = y - d / 2
    s.use(wood(0)).box((0, y, z + 0.035), (w + 0.02, d + 0.02, 0.07), 0.006)
    s.box((0, y, z + h - 0.02), (w + 0.03, d + 0.03, 0.045), 0.006)
    n = len(bays)
    for i in range(n + 1):
        s.box((-w / 2 + i * w / n, f, z + h / 2), (0.040, 0.045, h), 0.006)
    for sx in (-1, 1):
        s.box((sx * w / 2, y + d / 2 - 0.02, z + h / 2), (0.040, 0.045, h), 0.006)
        s.box((sx * (w / 2 + 0.004), y, z + h * 0.55), (0.020, 0.04, h), 0.004)
    for i, bay in enumerate(bays):
        x, wide = -w / 2 + (i + 0.5) * w / n, w / n - 0.055
        if bay == "s":
            screen(s, x, f + 0.004, z + h * 0.52, wide, h * 0.62, lit)
        elif bay == "d":
            screen(s, x, f + 0.004, z + h * 0.42, wide, h * 0.70, lit, 4)
            s.use(cloth)
            for k in range(3):
                s.box((x + (k - 1) * wide / 3, f - 0.024, z + h * 0.80), (wide / 3 - 0.008, 0.010, h * 0.25), 0.003)


def cloth(n):
    return hue(P.CLOTHS[n], mottle=0.06, worn=0.1, vary=0.02)


def eave_lamps(s, xs, y, z, lit):
    for i, x in enumerate(xs):
        s.use(flame(lit, P.PAPERS[i % 2], 0.6)).lathe([(0.020, 0.0), (0.040, -0.018), (0.044, -0.042), (0.038, -0.066), (0.018, -0.082)], 14, (x, y, z))
        s.use(wood(0)).tube([(x, y, z - 0.003), (x, y, z + 0.03)], 0.005, 5)


def steps(s, w, d):
    s.use(stone(0)).box((0, 0, 0.0), (w + 0.12, d + 0.14, 0.08), 0.014)
    s.use(stone(1)).box((0, -d / 2 - 0.13, -0.01), (0.30, 0.13, 0.05), 0.012)


def row_house(lit, seed):
    s = Shape("rowHouse", seed)
    w, d = 0.88, 0.50
    steps(s, w, d)
    storey(s, w, d, 0.03, 0.40, "sdw" if seed % 2 else "wds", lit, cloth=cloth(1))
    for k in range(4):
        s.use(wood(k % 2)).box(((0.24 if seed % 2 else -0.34) + k * 0.036, -d / 2 - 0.010, 0.25), (0.018, 0.02, 0.24), 0.003)
    swept_roof(s, (0, 0, 0.44), w / 2 + 0.11, d / 2 + 0.13, (0.30, 0.02), 0.25)
    eave_lamps(s, (-0.16, 0.16), -d / 2 - 0.07, 0.42, lit)
    return s.mesh()


def tall_house(lit, seed, cat=False):
    s = Shape("roofCopy" if cat else "tallHouse", seed)
    w, d = 0.86, 0.50
    steps(s, w, d)
    storey(s, w, d, 0.03, 0.36, "sds", lit, cloth=cloth(0))
    swept_roof(s, (0, 0, 0.39), w / 2 + 0.12, d / 2 + 0.12, (0.32, 0.17), 0.14, ridge=False)
    storey(s, 0.60, 0.36, 0.52, 0.21, "ss", lit)
    swept_roof(s, (0, 0, 0.73), 0.42, 0.29, (0.20, 0.02), 0.20)
    eave_lamps(s, (-0.15, 0.15), -d / 2 - 0.07, 0.37, lit)
    if cat:
        inkpurr(s, (0.03, 0.0, 0.945), 0.40, 1)
    return s.mesh()


def workshop(lit, seed):
    """Taku's: lanterns hung along its eaves to dry."""
    s = Shape("workshop", seed)
    w, d = 0.98, 0.46
    steps(s, w, d)
    storey(s, w, d, 0.03, 0.34, "ssds", lit, cloth=cloth(1))
    swept_roof(s, (0, 0, 0.37), w / 2 + 0.10, d / 2 + 0.11, (0.38, 0.15), 0.13, ridge=False)
    s.move((0.10, 0, 0))
    storey(s, 0.60, 0.32, 0.49, 0.18, "ss", lit)
    swept_roof(s, (0, 0, 0.67), 0.40, 0.25, (0.19, 0.02), 0.17)
    s.move()
    paper_lanterns(s, (-0.56, -0.36, 0.40), (0.56, -0.36, 0.40), 0.035, 7, 0.036, lit)
    return s.mesh()


def teahouse(lit, seed):
    """Long and low, a raised roof over its middle."""
    s = Shape("teahouse", seed)
    w, d = 1.82, 0.46
    steps(s, w, d)
    storey(s, w, d, 0.03, 0.26, "sssdsss", lit, cloth=cloth(0))
    swept_roof(s, (0, 0, 0.29), w / 2 + 0.13, d / 2 + 0.12, (0.66, 0.13), 0.13, ridge=False)
    storey(s, 0.72, 0.26, 0.40, 0.11, "ssss", lit)
    swept_roof(s, (0, 0, 0.51), 0.50, 0.22, (0.28, 0.02), 0.13)
    for x in (-0.84, 0.84):
        s.use(wood(1)).tube([(x, -d / 2 - 0.09, 0), (x, -d / 2 - 0.09, 0.29)], 0.016, 8)
    return s.mesh()


# ---- by the water
def moored_boat(seed):
    s = Shape("mooredBoat", seed)
    s.move((-0.08, 0.42, -0.045), (0, 0, 0.10))
    things.hull(s, 0.84, 0.29, 0.15, "#dd7157")
    s.move()
    s.use(wood(1)).tube([(0.56, -0.24, -0.4), (0.56, -0.24, 0.17)], 0.036, 10)
    s.use(things.rope()).tube([(0.32, 0.45, 0.13), (0.45, 0.12, 0.075), (0.56, -0.24, 0.11)], 0.009, 6)
    s.lathe([(0.036, 0.095), (0.048, 0.11), (0.036, 0.125)], 12, (0.56, -0.24, 0), close=False)
    return s.mesh()


def drum_bridge(seed):
    """A round stone bridge over the brook's pool, its rails on short posts."""
    s = Shape("bridge", seed)
    R, wide, y0 = 0.80, 0.42, 0.55
    top = lambda u: 0.06 + 0.40 * math.cos(u * math.pi / 2) ** 0.9   # u -1 to 1 along it
    n = 15
    for i in range(n):  # the arch's stones, front and back
        u0, u1 = i / n * 2 - 1, (i + 1) / n * 2 - 1
        um = (u0 + u1) / 2
        slope = math.atan2(top(u1) - top(u0), (u1 - u0) * R)
        s.use(stone(i)).box((um * R, y0, (top(u0) + top(u1)) / 2 - 0.075), (2 * R / n / math.cos(slope) - 0.010, wide, 0.15), 0.016, (0, -slope, 0))
        s.use(stone(i + 1)).box((um * R, y0, (top(u0) + top(u1)) / 2 + 0.012), (2 * R / n / math.cos(slope) - 0.006, wide + 0.05, 0.035), 0.010, (0, -slope, 0))
    for sx in (-1, 1):
        s.use(stone(0)).box((sx * (R - 0.02), y0, -0.12), (0.17, wide + 0.04, 0.36), 0.02)
    for side in (-1, 1):
        y = y0 + side * (wide / 2 + 0.005)
        us = [k / 6 * 2 - 1 for k in range(7)]
        for u in us:
            s.use(hue("#b8485c", worn=0.4)).tube([(u * R * 0.97, y, top(u)), (u * R * 0.97, y, top(u) + 0.19)], 0.017, 8)
            s.use(trim()).ball((u * R * 0.97, y, top(u) + 0.20), 0.024, n=2)
        for dz, r in ((0.165, 0.016), (0.095, 0.010)):
            s.use(hue("#b8485c", worn=0.4)).tube([(u * R * 0.97, y, top(u) + dz) for u in [k / 24 * 2 - 1 for k in range(25)]], r, 8)
    for i in range(15):  # stones round the pool
        a = i * TAU / 15
        x, y = 0.95 * math.cos(a), y0 + 0.78 * math.sin(a)
        if abs(y - y0) > 0.28:
            s.use(stone(i)).ball((x, y, 0.0), s.rnd.uniform(0.06, 0.10), (1.3, 1, 0.65), 2, 0.3)
    return s.mesh()


def lily_pond(seed):
    s = Shape("lilyPond", seed)
    for i in range(22):
        a = i * TAU / 22 + s.rnd.uniform(-0.06, 0.06)
        s.use(stone(i)).ball((0.47 * math.cos(a), 0.54 + 0.53 * math.sin(a), 0.0), s.rnd.uniform(0.045, 0.075), (1.3, 1, 0.65), 2, 0.3)
    return s.mesh()


def fall(seed):
    """Rocks the brook comes out of."""
    s = Shape("fall", seed)
    for x, y, r in ((-0.22, 0.10, 0.20), (0.20, 0.12, 0.22), (0.0, 0.26, 0.26), (-0.30, -0.12, 0.11), (0.32, -0.10, 0.12)):
        s.use(stone(1)).ball((x, y, r * 0.5), r, (1, 0.8, 1.25), 3, 0.35)
    s.use(hue("#c9d6ff", second="#8fa4ee", rough=0.15, mottle=0.1, worn=0, wood="y"))
    s.sheet([[(x, -0.02 - 0.11 * v ** 2, 0.36 * (1 - v) - 0.06) for x in (-0.085, -0.03, 0.03, 0.085)] for v in (1, 0.75, 0.5, 0.25, 0)])
    return s.mesh()


# ---- lanterns
def lantern(lit, seed):
    s = Shape("stoneLantern", seed)
    stone_lantern(s, (0, 0, 0), 1.0, lit)
    return s.mesh()


def lantern_line(lit, seed):
    s = Shape("lanternLine", seed)
    for sx in (-1, 1):
        s.use(wood(0)).tube([(sx * 0.48, 0, -0.05), (sx * 0.48, 0, 1.02)], [0.030, 0.024], 9)
        s.use(trim()).ball((sx * 0.48, 0, 1.03), 0.032, n=2)
        s.use(stone(0)).box((sx * 0.48, 0, 0.01), (0.13, 0.13, 0.08), 0.014)
    s.use(wood(0)).tube([(-0.54, 0, 0.965), (0.54, 0, 0.965)], 0.018, 8)
    paper_lanterns(s, (-0.47, 0, 0.94), (0.47, 0, 0.94), 0.05, 4, 0.082, lit)
    return s.mesh()


def yard_post(lit, seed):
    s = Shape("yardPost", seed)
    lantern_post(s, (0, 0, 0), 1.0, lit)
    return s.mesh()


# ---- clipped green
def cat_eyes(s, x, y, z, k=1.0):
    """Two green eyes that look out of a hedge."""
    for sx in (-1, 1):
        s.use(hue("#c8f06a", second="#e9ff9f", glow=0.9, mottle=0.04, worn=0, vary=0)).ball((x + sx * 0.085 * k, y, z), 0.046 * k, (1.15, 0.45, 0.80), 3)
        s.use(hue("#1b2a24", worn=0, vary=0)).ball((x + sx * 0.085 * k, y - 0.017 * k, z), 0.026 * k, (0.42, 0.45, 1.25), 2)


def hedge(s, x0, x1, y0, y1, h):
    """A clipped hedge: leaves all over a block with soft edges."""
    leaf = leaves(P.HEDGE)
    s.use(leaf[1]).box(((x0 + x1) / 2, (y0 + y1) / 2, h / 2 - 0.02), (x1 - x0, y1 - y0, h), 0.05)
    r = s.rnd
    faces = (((x1 - x0) * h, lambda: ((r.uniform(x0, x1), y0, r.uniform(0, h)), (0, -1, 0.2))),
             ((x1 - x0) * (y1 - y0) * 0.7, lambda: ((r.uniform(x0, x1), r.uniform(y0, y1), h - 0.02), (0, 0, 1))),
             ((y1 - y0) * h * 0.6, lambda: ((x0, r.uniform(y0, y1), r.uniform(0, h)), (-1, 0, 0.2))),
             ((y1 - y0) * h * 0.6, lambda: ((x1, r.uniform(y0, y1), r.uniform(0, h)), (1, 0, 0.2))))
    for i, (area, spot) in enumerate(faces):
        for _ in range(int(area * 1500)):
            at, out = spot()
            s.use(leaf[2] if i == 1 and r.random() < 0.7 else leaf[r.randrange(2)])
            nature.leaflet(s, at, out, r.uniform(0.030, 0.050))


def maze(cat, seed):
    """An S of hedges, open to us at its foot; eyes in two of them."""
    s = Shape("mazeCopy" if cat else "hedgeMaze", 7)
    H = 0.42
    hedge(s, -0.56, 0.12, 0.0, 0.42, H)
    hedge(s, 0.32, 0.56, 0.95, 2.15, H)
    hedge(s, -0.24, 0.56, 2.05, 2.45, H)
    hedge(s, -0.56, -0.31, 1.60, 4.10, H)
    hedge(s, -0.36, 0.56, 3.75, 4.20, H)
    cat_eyes(s, -0.22, -0.025, 0.24)
    cat_eyes(s, 0.14, 3.725, 0.24, 0.9)
    if cat:
        inkpurr(s, (-0.24, 0.20, H), 0.36, 1, False)
    return s.mesh()


def hedge_copy(seed):
    s = Shape("hedgeCopy", seed)
    hedge(s, -0.56, 0.56, 0.0, 0.40, 0.46)
    cat_eyes(s, 0.20, -0.025, 0.26)
    inkpurr(s, (-0.18, 0.18, 0.46), 0.36, 1, False)
    return s.mesh()


def topiary_cat(seed):
    """A sitting cat clipped out of box, on a stone foot."""
    s = Shape("topiaryCat", seed)
    s.use(stone(0)).box((0, 0, 0.03), (0.46, 0.34, 0.09), 0.018)
    leaf = leaves(P.HEDGE)
    put = lambda at, r, sq, many: leafy(s, at, r, leaf, sq, many, (0.024, 0.040), -0.6)
    put((0.0, 0.03, 0.22), 0.185, (1.0, 0.85, 0.95), 260)
    put((-0.02, -0.03, 0.37), 0.125, (1.0, 0.85, 1.1), 150)
    put((-0.03, -0.05, 0.54), 0.125, (1.1, 0.95, 0.92), 170)
    for sx in (-1, 1):
        put((-0.03 + sx * 0.088, -0.03, 0.645), 0.042, (0.8, 0.7, 1.5), 34)
        put((-0.03 + sx * 0.075, -0.14, 0.12), 0.052, (0.9, 1.1, 1.2), 34)
    for i in range(6):
        a = -0.6 + i * 0.52
        put((0.17 + 0.075 * math.sin(a), 0.02, 0.13 + 0.058 * i), 0.044, (1, 1, 1), 26)
    return s.mesh()


def shrub(seed):
    s = Shape("shrub", seed)
    leaf = leaves(("#33605a", "#4c7f6c", "#76a681"))
    for x, r in ((-0.13, 0.13), (0.03, 0.155), (0.17, 0.115)):
        leafy(s, (x, s.rnd.uniform(-0.03, 0.03), 0.05), r, leaf, (1.05, 0.85, 0.85), 110)
    for _ in range(7):
        s.use(hue(P.CHERRY[2], worn=0)).ball((s.rnd.uniform(-0.22, 0.22), -0.11, s.rnd.uniform(0.07, 0.17)), 0.014, n=1)
    return s.mesh()


# ---- the Lantern Yard's wall
SPAN = 1.12


def yard_wall(lit, name, spans, joined, seed):
    s = Shape(name, seed)
    span = SPAN if spans > 1 else 0.86
    half, h = span * spans / 2, 0.52
    courses(s, -half - joined, half, 0.0, h)
    for i in range(spans):
        ivy(s, -half + span * (i + 0.64), -0.13, h + 0.02, 0.30, 0.34)
    for i in range(1 if joined else 0, spans + 1):
        pillar(s, -half + i * span, 0.0, 0.64, lit)
    return s.mesh()


def yard_flames(spans, joined):
    """Where that wall's little flames are, for the light they throw."""
    span = SPAN if spans > 1 else 0.86
    return tuple(((-span * spans / 2 + i * span, -0.26, 0.31), 1.1) for i in range(1 if joined else 0, spans + 1))


# How far right of its middle the wall's last stretch is built, so its first
# pillar stands where the run before it ends.
YARD_PAST = 0.31


def yard_end(lit, seed):
    return yard_wall(lit, "yardEnd", 8, 0.20, seed)


def kinds(lit):
    tree = lambda name, tones, tall: lambda seed: nature.cloud_tree(name, seed, tones, P.BARK, tall)
    return {
        "rowHouse": partial(row_house, lit), "tallHouse": partial(tall_house, lit), "roofCopy": lambda seed: tall_house(lit, seed, True), "workshop": partial(workshop, lit), "teahouse": partial(teahouse, lit),
        "mooredBoat": moored_boat, "bridge": drum_bridge, "lilyPond": lily_pond,
        "stoneLantern": partial(lantern, lit), "lanternLine": partial(lantern_line, lit), "yardPost": partial(yard_post, lit),
        "hedgeMaze": partial(maze, False), "mazeCopy": partial(maze, True), "hedgeCopy": hedge_copy, "topiaryCat": topiary_cat, "shrub": shrub,
        "cherry": tree("cherry", P.CHERRY, 1.12), "maple": tree("maple", P.MAPLE, 1.04), "evergreen": tree("evergreen", P.EVERGREEN, 0.98),
        "yardWall": partial(yard_wall, lit, "yardWall", 1, 0), "yardRun": partial(yard_wall, lit, "yardRun", 3, 0.20), "yardEnd": partial(yard_end, lit),
    }


# Where each kind's flames are: a place at size 1, and how strong.
LAMPS = {
    "stoneLantern": (((0, -0.20, 0.40), 5.5),),
    "lanternLine": (((-0.24, -0.34, 0.46), 2.6), ((0.26, -0.34, 0.46), 2.6)),
    "yardPost": (((0, -0.26, 0.68), 9.0),),
    "rowHouse": (((-0.15, -0.62, 0.22), 3.0),),
    "tallHouse": (((0, -0.62, 0.22), 3.5),), "roofCopy": (((0, -0.62, 0.22), 3.5),),
    "workshop": (((0, -0.62, 0.26), 4.0),),
    "teahouse": (((-0.5, -0.55, 0.18), 2.5), ((0.5, -0.55, 0.18), 2.5)),
    "yardWall": yard_flames(1, 0), "yardRun": yard_flames(3, 1), "yardEnd": yard_flames(8, 1),
}
