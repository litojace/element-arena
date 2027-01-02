"""Coilworks' houses: brick under copper, barrel roofs, flat ones with a tank
or a great spool and a mast, lit or dark."""
import math

import houses
from houses import Make, Size
from kit import Shape, hue

from . import palette as P

ROOFS = ("gable", "vault", "flat", "spool")


def make(wall, roof, lights, door=("#4a6ec0", "#6c8cd8"), glass=None):
    col, dark = P.ROOFS[roof]
    tone = P.WALLS[wall]
    return Make(wall=hue(tone, second="#c8b8cc", blocks=(0.10, 0.045, P.JOINT, 0), mottle=0.22, grain=12, bump=0.5, worn=0.3, vary=0.03), trim=hue("#5c5876", second="#8a86a8", worn=0.35, vary=0),
                roof=hue(col, second=dark, rough=0.45, metal=0.25, mottle=0.20, worn=0.4, vary=0.04), ridge=hue(dark, second=col, rough=0.45, metal=0.3, worn=0.4, vary=0),
                door=hue(door[0], second=door[1], wood=True, worn=0.2, vary=0), glass=(glass or P.lit(P.GLASS_LIT, 0.95)) if lights else P.dark_glass(), boards=0, tile=(0.10, 0.34))


def mast(s, x, y, z, tall, live):
    s.use(P.iron()).tube([(x, y, z), (x, y, z + tall)], [0.012, 0.007], 6)
    for k in (0.45, 0.65, 0.82):
        s.box((x, y, z + tall * k), (0.11 * (1.3 - k), 0.012, 0.012), 0.003)
    s.use(P.lit("#ff8a5a", 1.0) if live else P.iron()).ball((x, y, z + tall + 0.012), 0.020, n=2)


def insulator(s, x, y, z, r=0.055, discs=3, core=False):
    """`core`: a stem through its discs, for whoever sees it level."""
    s.use(P.porcelain())
    for i in range(discs):
        s.lathe([(r * 0.4, 0), (r, 0.012), (r, 0.026), (r * 0.4, 0.040)], 16, (x, y, z + i * r * 0.95))
    if core:
        s.lathe([(r * 0.62, 0), (r * 0.62, discs * r * 0.95)], 16, (x, y, z), close=False)


def tank(s, x, y, z, r, tall):
    """A water tank on legs under a little hat."""
    s.use(P.iron())
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.tube([(x + sx * r * 0.75, y + sy * r * 0.7, z), (x + sx * r * 0.62, y + sy * r * 0.6, z + tall * 0.34)], 0.013, 5)
    s.use(hue("#6cb29e", second="#437a72", mottle=0.2, worn=0.3, vary=0)).lathe([(r * 0.96, z + tall * 0.32), (r, z + tall * 0.6), (r * 0.96, z + tall * 0.84)], 20, (x, y, 0))
    s.use(P.copper(True)).lathe([(r * 1.16, z + tall * 0.82), (r * 0.5, z + tall * 0.94), (0.004, z + tall)], 20, (x, y, 0), close=False)


def flat_top(s, size, m, spool, live):
    w, d, z = size.wide, size.deep, size.wall
    s.use(m.ridge).box((0, 0, z + 0.03), (w + 0.10, d + 0.10, 0.06), 0.010)
    s.use(m.trim)
    for y in (-d / 2 - 0.02, d / 2 + 0.02):
        s.box((0, y, z + 0.09), (w + 0.09, 0.04, 0.08), 0.008)
    for sx in (-1, 1):
        s.box((sx * (w / 2 + 0.025), 0, z + 0.09), (0.04, d + 0.06, 0.08), 0.008)
    if spool:  # a great coil of copper between two steel discs
        z += 0.06
        s.use(P.steel(1)).lathe([(0.27, z), (0.27, z + 0.03)], 26)
        for i in range(6):
            s.use(P.copper(i % 2 == 1)).lathe([(0.19, z + 0.032 + i * 0.036), (0.215, z + 0.050 + i * 0.036), (0.19, z + 0.068 + i * 0.036)], 26)
        s.use(P.steel(1)).lathe([(0.33, z + 0.25), (0.33, z + 0.285)], 28)
        mast(s, 0, 0, z + 0.285, 0.34, live)
    else:
        tank(s, -0.20, 0.08, z + 0.06, 0.15, 0.36)
        mast(s, 0.28, 0.05, z + 0.06, 0.42, live)


def hoop(s, at, thick, n, round=8):  # noqa: A002
    """A closed ring of rod, `at` an angle: its two ends run past each other
    and taper inside, so that neither a gap nor a doubled face shows."""
    s.tube([at(i * math.tau / n) for i in range(-1, n + 2)], [thick * 0.8, *[thick] * (n + 1), thick * 0.8], round)


def town_house(seed, floors, roof, wall, lights, metal="copper", door=("#4a6ec0", "#6c8cd8"), stripe=None, glass=None, closed=False):
    """One house a unit wide, its door and windows to the road. `door`: its two
    tones; `stripe`: the awning's color, or one of the town's two by its seed;
    `glass`: its lit windows, when not the town's own; `closed`: its round
    window's frame without a seam, for one seen close."""
    s = Shape("townHouse", seed)
    r = s.rnd
    m = make(wall, "iron" if roof in ("flat", "spool") else metal, lights, door, glass)
    size = Size(0.94, 0.62, 0.42 + 0.36 * (floors - 1), 0.36 if roof == "gable" else 0.34, vault=roof == "vault")
    if roof in ("gable", "vault"):
        houses.house(s, size, m)
    else:
        s.use(m.wall).box((0, 0, size.wall / 2), (size.wide, size.deep, size.wall), 0.006)
        flat_top(s, size, m, roof == "spool", lights)
    f, side = -size.deep / 2, 1 if seed % 2 else -1
    houses.door(s, size, m, side * 0.26, 0.15, 0.27)
    houses.awning(s, size, side * 0.26, 0.355, 0.26, 0.11, (stripe or ("#5f86d8" if seed % 3 else "#e8b64a"), "#f2ead6"))
    dark = Make(**{**m.__dict__, "glass": P.dark_glass()})
    houses.window(s, size, m, -side * 0.18, 0.21, 0.19, 0.19)
    for floor in range(1, floors):
        for u in (-0.24, 0.24):
            houses.window(s, size, dark if lights and r.random() < 0.2 else m, u, 0.23 + 0.36 * floor, 0.17, 0.19)
    if roof == "vault":  # its round window
        z = size.wall + 0.13
        frame = lambda a: (0.10 * math.cos(a), f - 0.012, z + 0.10 * math.sin(a))
        s.use(P.copper())
        if closed:
            hoop(s, frame, 0.016, 24, 6)
        else:
            s.tube([frame(i * math.tau / 24) for i in range(25)], 0.016, 6)
        s.use(m.glass).slab([(0.095 * math.cos(a), z + 0.095 * math.sin(a)) for a in [i * math.tau / 24 for i in range(24)]], f - 0.010, f + 0.004)
        s.use(m.trim).box((0, f - 0.014, z), (0.012, 0.014 if closed else 0.012, 0.19), 0.002).box((0, f - 0.014, z), (0.19, 0.012, 0.012), 0.002)
    if roof == "gable":
        houses.chimney(s, -side * 0.28, 0.08, size.wall + 0.10, 0.26, m.wall, m.trim, 0.10)
        insulator(s, -side * 0.28, 0.08, size.wall + 0.42)
    # a pipe up the corner
    s.use(P.copper(True)).tube([(-side * 0.40, f - 0.025, 0.02), (-side * 0.40, f - 0.025, size.wall - 0.03)], 0.014, 7)
    for z in (0.12, size.wall - 0.10):
        s.use(P.iron()).box((-side * 0.40, f - 0.02, z), (0.05, 0.03, 0.020), 0.003)
    return s.mesh()


def street(lights):
    """The kinds of house a street is built of."""
    walls = tuple(P.WALLS)
    return [town_house(800 + i, 1 + (i % 3 != 1), ROOFS[i % 4], walls[(i * 3 + i // 4) % 4], lights, ("copper", "patina")[(i // 2) % 2]) for i in range(8)]
