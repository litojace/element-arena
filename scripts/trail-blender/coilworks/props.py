"""Coilworks' things, as their layout names them
(trail/paint/coilworks/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

import houses
from houses import Size
from kit import TAU, Shape, hue, timber

from . import palette as P
from .machines import coil, torus
from .town import insulator, make, town_house

BLUE_LAMP, GOLD_LAMP = "#8ab6ff", P.BULB


def washhouse(seed):
    """Auntie Rinse's: three round drums of washing under a striped awning."""
    s = Shape("washhouse", seed)
    m = make("slate", "patina", True)
    size = Size(1.42, 0.70, 0.74, 0.40, vault=True)
    houses.house(s, size, m)
    f = -size.deep / 2
    s.use(P.plain("#a7aecb", second="#c9d0e6", mottle=0.16)).box((0, f - 0.012, 0.36), (1.40, 0.03, 0.70), 0.008)
    houses.awning(s, size, 0, 0.74, 1.40, 0.15, ("#f0c451", "#f6ecd6"))
    clothes = ("#f0c451", "#5f86d8", "#f1ede4", "#d9594c")
    for i, x in enumerate((-0.50, -0.14, 0.22)):
        s.use(P.steel(1)).tube([(x + 0.145 * math.cos(a), f - 0.036, 0.34 + 0.145 * math.sin(a)) for a in [k * TAU / 28 for k in range(29)]], 0.022, 8)
        s.use(P.lit("#4f6fb8", 0.55)).slab([(x + 0.14 * math.cos(a), 0.34 + 0.14 * math.sin(a)) for a in [k * TAU / 28 for k in range(28)]], f - 0.034, f - 0.02)
        for k in range(6):
            a = math.pi * (1.12 + 0.76 * k / 5)
            s.use(P.plain(clothes[(k + i) % 4])).ball((x + 0.088 * math.cos(a), f - 0.038, 0.34 + 0.088 * math.sin(a)), 0.046, (1.1, 0.35, 0.9), 2, 0.2)
        s.use(P.lit("#eaf4ff", 0.9)).tube([(x + 0.105 * math.cos(a), f - 0.044, 0.34 + 0.105 * math.sin(a)) for a in (2.0, 2.3, 2.6)], 0.007, 5)
    s.use(timber("#e9b84a", "#a97a2c"))
    for i in range(3):
        s.box((0.50 + i * 0.075, f - 0.036, 0.27), (0.070, 0.024, 0.52), 0.004)
    s.use(P.copper()).tube([(-0.77, f + 0.06, 0.02), (-0.77, f + 0.06, 1.0), (-0.77, f + 0.06, 1.06)], 0.030, 10)
    s.use(P.copper(True)).lathe([(0.05, 1.06), (0.055, 1.10), (0.01, 1.13)], 14, (-0.77, f + 0.06, 0))
    return s.mesh()


def street_lamp(col, seed):
    """An iron lamp, its arm to the east. `col` None: its light is out."""
    s = Shape("streetLamp", seed)
    s.move((-0.08, 0, 0))
    s.use(P.iron()).lathe([(0.065, -0.02), (0.060, 0.05), (0.035, 0.09), (0.024, 0.13)], 14)
    s.tube([(0, 0, 0.1), (0, 0, 0.95)], 0.020, 10)
    s.tube([(0.10 - 0.10 * math.cos(a), 0, 0.95 + 0.12 * math.sin(a)) for a in [i * math.pi / 14 for i in range(15)]], 0.016, 8)
    for z in (0.34, 0.90):
        s.lathe([(0.021, z - 0.02), (0.032, z), (0.021, z + 0.02)], 12)
    s.lathe([(0.012, 0.955), (0.055, 0.93), (0.066, 0.90)], 16, (0.20, 0, 0), close=False)
    s.use(P.lit(col, 1.05) if col else P.dark_glass()).ball((0.20, 0, 0.865), 0.062, n=3)
    return s.mesh()


LAMP_AT = (0.12, -0.10, 0.84)


def sock(s, x, y, z, col, k=1.0, second="#ffffff"):
    leg = [(-0.030, 0), (-0.030, -0.115), (-0.020, -0.150), (0.020, -0.160), (0.070, -0.150), (0.078, -0.118), (0.045, -0.098), (0.030, -0.085), (0.030, 0)]
    s.use(P.plain(col, second=second, mottle=0.14)).slab([(x + a * k, z + b * k) for a, b in leg], y - 0.014, y + 0.014)
    s.use(P.plain("#f4eee0"))
    s.box((x, y, z - 0.012), (0.068 * k, 0.034, 0.028), 0.004)
    s.box((x + 0.060 * k, y, z - 0.134 * k), (0.034 * k, 0.034, 0.036 * k), 0.004)


def washing_line(seed):
    """Socks across the street, blue ones and yellow ones."""
    s = Shape("washingLine", seed)
    for sx in (-1, 1):
        s.use(P.iron()).tube([(sx * 1.24, 0, -0.04), (sx * 1.24, 0, 0.88)], 0.022, 9)
        s.box((sx * 1.24, 0, 0.85), (0.20, 0.03, 0.03), 0.005)
        s.lathe([(0.05, -0.01), (0.045, 0.05), (0.025, 0.07)], 12, (sx * 1.24, 0, 0))
    z = lambda x: 0.845 - 0.055 * (1 - (x / 1.24) ** 2)
    s.use(hue("#d8cdb8", worn=0, vary=0)).tube([(x, 0, z(x)) for x in [-1.24 + i * 0.124 for i in range(21)]], 0.007, 5)
    for i in range(10):
        x = -1.02 + i * 0.215 + (0.08 if i > 4 else 0)
        sock(s, x, 0, z(x) - 0.012, "#5f8ae0" if i < 5 else "#efbf45", 1.05)
        s.use(P.wood()).box((x, -0.018, z(x) + 0.002), (0.014, 0.02, 0.042), 0.003)
    return s.mesh()


def tall_house(roof, wall, lights, metal, seed):
    return town_house(seed, 2, roof, wall, lights, metal)


def laundry_basket(seed):
    s = Shape("laundryBasket", seed)
    s.use(hue("#c99a5c", second="#8f6236", grain=40, bump=0.8, blocks=(0.045, 0.022, "#7a5230", 0), worn=0.2, vary=0)).lathe([(0.19, 0), (0.24, 0.20), (0.25, 0.21), (0.20, 0.21)], 28, close=False)
    s.use(hue("#e2b878", worn=0.1, vary=0))
    torus(s, 0.245, 0.018, 0.21)
    for i in range(12):
        a, d = i * 2.4, 0.17 * math.sqrt((i + 0.5) / 12)
        s.use(P.plain(("#5f8ae0", "#efbf45", "#f3eee2", "#d9594c")[i % 4], second="#ffffff")).ball((d * math.cos(a), d * math.sin(a), 0.235 + 0.05 * (1 - d / 0.17)), 0.080, (1.15, 1, 0.75), 3, 0.28)
    for i, x in enumerate((-0.13, 0.10)):
        sock(s, x, -0.245, 0.26, ("#5f8ae0", "#efbf45")[i], 0.75)
    return s.mesh()


def puddle(core, seed):
    """Rain on the ground, the storm in it."""
    s = Shape("puddle", seed)
    s.use(hue("#2b3566", second="#4a5fae", rough=0.04, mottle=0.2, bump=0.0, worn=0, vary=0))
    s.ball((0, 0, 0), 1, (0.42, 0.34, 0.034), 4, 0.35)
    s.ball((0.24, 0.10, 0), 1, (0.20, 0.17, 0.032), 3, 0.35)
    s.use(P.lit(core, 0.42))  # too faint to be a lamp to the painter
    for x, y, long in ((-0.10, 0.06, 0.26), (0.10, -0.08, 0.17), (0.20, 0.12, 0.10)):
        s.ball((x, y, 0.034 * (1 - ((x / 0.42) ** 2 + (y / 0.34) ** 2) * 0.5)), 1, (long, 0.020, 0.004), 2)
    return s.mesh()


def water_tank(seed):
    s = Shape("waterTank", seed)
    s.use(P.iron())
    for sx in (-1, 1):
        for y in (-0.22, 0.22):
            s.tube([(sx * 0.31, y, -0.03), (sx * 0.27, y, 0.40)], 0.024, 8)
        s.tube([(sx * 0.31, -0.22, 0.06), (-sx * 0.28, -0.22, 0.36)], 0.012, 6)
    s.box((0, 0, 0.41), (0.70, 0.56, 0.045), 0.008)
    n, r = 22, 0.33
    for i in range(n):
        a = i * TAU / n
        s.use(timber(("#b07c56", "#9a6a4a", "#bd8a62")[i % 3], "#5e3e2e")).box((r * math.cos(a), r * math.sin(a) * 0.85, 0.71), (0.030, 0.096, 0.56), 0.006, (0, 0, a))
    s.use(P.iron())
    for z in (0.50, 0.71, 0.92):
        s.tube([((r + 0.018) * math.cos(a), (r + 0.018) * math.sin(a) * 0.85, z) for a in [i * TAU / 32 for i in range(33)]], 0.010, 5)
    s.use(P.copper(True)).lathe([(0.42, 0.98), (0.40, 1.01), (0.20, 1.15), (0.015, 1.27)], 30, close=False)
    s.use(P.copper()).ball((0, 0, 1.28), 0.032, n=2)
    s.tube([(0.10, -0.30, 0.48), (0.10, -0.36, 0.44), (0.10, -0.36, 0.05)], 0.018, 7)
    return s.mesh()


def ac_unit(seed):
    s = Shape("acUnit", seed)
    s.use(P.steel(1)).box((0, 0, 0.27), (0.64, 0.34, 0.44), 0.018)
    s.use(P.iron())
    for x in (-0.24, 0.24):
        s.box((x, 0, 0.025), (0.09, 0.36, 0.06), 0.008)
    for x in (-0.155, 0.155):
        s.use(P.plain("#2c3152")).slab([(x + 0.125 * math.cos(a), 0.28 + 0.125 * math.sin(a)) for a in [k * TAU / 26 for k in range(26)]], -0.178, -0.168)
        for k in range(5):
            a = k * TAU / 5 + 0.3
            s.use(P.steel(0)).slab([(x + 0.02 * math.cos(a), 0.28 + 0.02 * math.sin(a)), (x + 0.11 * math.cos(a - 0.1), 0.28 + 0.11 * math.sin(a - 0.1)), (x + 0.11 * math.cos(a + 0.55), 0.28 + 0.11 * math.sin(a + 0.55))], -0.186, -0.180)
        s.use(P.steel(2))
        for r in (0.13, 0.085, 0.04):
            s.tube([(x + r * math.cos(a), -0.192, 0.28 + r * math.sin(a)) for a in [k * TAU / 26 for k in range(27)]], 0.006 if r < 0.12 else 0.012, 5)
    s.use(P.steel(2))
    for i in range(5):
        s.box((-0.2 + i * 0.1, 0.02, 0.494), (0.06, 0.24, 0.008), 0.002)
    return s.mesh()


def warning_cone(seed):
    s = Shape("warningCone", seed)
    s.use(P.plain("#f07a3a", second="#ff9c58")).box((0, 0, 0.012), (0.18, 0.18, 0.026), 0.006)
    s.lathe([(0.068, 0.024), (0.040, 0.13), (0.016, 0.245), (0.010, 0.25)], 20)
    s.use(P.plain("#fbf4e6")).lathe([(0.0535, 0.085), (0.0395, 0.142)], 20, close=False)
    s.lathe([(0.0325, 0.172), (0.0245, 0.206)], 20, close=False)
    return s.mesh()


def spool(cable, seed):
    """A drum of cable on its side, its end run out along the ground."""
    s = Shape("spool", seed)
    flat = lambda z: s.use(P.wood()).lathe([(0.02, z), (0.235, z), (0.24, z + 0.012), (0.235, z + 0.028), (0.02, z + 0.028)], 30)
    flat(0.0)
    s.use(cable())
    for i in range(6):
        torus(s, 0.165, 0.020, 0.048 + i * 0.030, n=28)
    flat(0.215)
    s.use(P.plain("#3a2c3a")).lathe([(0.045, 0.244), (0.045, 0.247)], 16)
    s.use(timber("#8f6440", "#5a3a26"))
    torus(s, 0.13, 0.006, 0.245)
    s.use(cable()).tube([(0.17, -0.02, 0.05), (0.24, -0.06, 0.040), (0.36, -0.03, 0.036), (0.46, -0.10, 0.036), (0.60, -0.08, 0.036)], 0.015, 7)
    return s.mesh()


def tin_bucket(seed):
    s = Shape("tinBucket", seed)
    s.use(P.steel(1)).lathe([(0.075, 0), (0.110, 0.205), (0.118, 0.21), (0.106, 0.21), (0.075, 0.03)], 24, close=False)
    s.use(P.steel(2)).lathe([(0.093, 0.10), (0.098, 0.115), (0.096, 0.13)], 24, close=False)
    s.use(P.iron()).tube([(0.108 * math.cos(a), -0.055 * math.sin(a), 0.205 + 0.075 * math.sin(a)) for a in [i * math.pi / 12 for i in range(13)]], 0.007, 5)
    return s.mesh()


def big_transformer(seed):
    """A finned green box of current, a bolt on its sign."""
    s = Shape("bigTransformer", seed)
    green = lambda: hue("#5b9a8c", second="#7cc0ac", mottle=0.18, worn=0.35, vary=0.02)
    s.use(green()).box((0, 0, 0.25), (0.98, 0.34, 0.38), 0.014)
    for i in range(19):
        if abs(i - 9) > 2:
            s.box((-0.45 + i * 0.05, -0.185, 0.27), (0.018, 0.06, 0.30), 0.004)
    s.use(P.steel(1)).box((0, 0, 0.45), (1.06, 0.42, 0.035), 0.008)
    P.hazard(s, -0.52, 0.52, -0.215, 0.02, 0.07, 0.10)
    s.use(P.iron()).box((0, 0, 0.03), (1.04, 0.40, 0.06), 0.008)
    s.use(P.plain("#f4c443")).slab([(-0.085, 0.20), (0.085, 0.20), (0.0, 0.345)], -0.196, -0.17)
    s.use(P.plain("#2c2a3e")).slab([(0.012, 0.325), (-0.026, 0.258), (-0.002, 0.258), (-0.012, 0.212), (0.028, 0.272), (0.004, 0.272)], -0.202, -0.19)
    for x in (-0.38, -0.14, 0.14, 0.38):
        insulator(s, x, 0, 0.465, 0.040, 3)
    return s.mesh()


def signal_post(seed, lamps=(None, P.EAST), held=False):
    """`lamps`: the top one's color and the lower one's; None is dark.
    `held`: with the straps that hold its ladder to the post."""
    s = Shape("signalPost", seed)
    s.use(P.iron()).tube([(-0.04, 0, -0.03), (-0.04, 0, 1.12)], 0.032, 12)
    s.box((-0.04, 0, 0.02), (0.16, 0.16, 0.06), 0.012)
    s.use(P.plain("#3c4264")).slab([(-0.04 + 0.105 * math.cos(a), (1.40 if math.sin(a) >= 0 else 1.18) + 0.105 * math.sin(a)) for a in [k * TAU / 28 for k in range(28)]], -0.075, 0.05)
    for z, col in zip((1.39, 1.20), lamps):
        s.use(P.lit(col, 1.25) if col else P.dark_glass()).ball((-0.04, -0.078, z), 0.060, (1, 0.35, 1), 3)
        s.use(P.iron()).tube([(-0.04 + 0.075 * math.cos(a), -0.13, z + 0.075 * math.sin(a)) for a in [k * math.pi / 12 for k in range(13)]], 0.013, 6)
    for x in (0.06, 0.16):
        s.tube([(x, 0.03, -0.02), (x, 0.03, 1.02)], 0.009, 6)
    for i in range(11):
        s.tube([(0.06, 0.03, 0.07 + i * 0.09), (0.16, 0.03, 0.07 + i * 0.09)], 0.007, 5)
    for z in (0.30, 0.64, 0.98) if held else ():
        s.box((0.06, 0.03, z), (0.22, 0.014, 0.022), 0.003)
    return s.mesh()


def steel_crate(seed):
    s = Shape("steelCrate", seed)
    s.use(P.steel(0)).box((0, 0, 0.21), (0.41, 0.36, 0.40), 0.014)
    s.use(P.steel(1))
    for z in (0.03, 0.40):
        s.box((0, 0, z), (0.44, 0.39, 0.045), 0.010)
    for x in (-0.19, 0.19):
        s.box((x, -0.18, 0.21), (0.05, 0.03, 0.36), 0.008)
    s.use(P.plain("#efbd42")).box((0, -0.186, 0.21), (0.34, 0.014, 0.035), 0.003)
    s.use(P.iron()).box((0, -0.19, 0.30), (0.12, 0.02, 0.045), 0.006)
    return s.mesh()


def cap_bank(seed):
    """Four tall jars of charge joined by a copper bar."""
    s = Shape("capBank", seed)
    s.use(P.iron()).box((0, 0, 0.05), (0.60, 0.26, 0.10), 0.012)
    s.use(P.plain("#efbd42")).box((0, -0.133, 0.05), (0.54, 0.008, 0.018), 0.002)
    for i in range(4):
        x = -0.21 + i * 0.14
        s.use(P.steel(1)).lathe([(0.055, 0.10), (0.057, 0.12), (0.057, 0.36), (0.050, 0.385), (0.02, 0.39)], 20, (x, 0, 0))
        s.use(P.lit(P.WEST_CORE, 0.8)).box((x, -0.058, 0.22), (0.020, 0.006, 0.09), 0.002)
        s.use(P.porcelain()).lathe([(0.02, 0.385), (0.028, 0.40), (0.02, 0.425)], 14, (x, 0, 0))
    s.use(P.copper()).tube([(-0.25, 0, 0.432), (0.25, 0, 0.432)], 0.017, 9)
    return s.mesh()


def magnet(col, side, seed):
    """A horseshoe as tall as a house, and what it has caught."""
    s = Shape("magnet", seed)
    r, thick, tall = 0.30, 0.115, 1.12
    bend = [(r * math.cos(a), 0.0, 0.52 + r * math.sin(a)) for a in [math.pi + i * math.pi / 16 for i in range(17)]]
    paint = hue(col[0], second=col[1], rough=0.4, mottle=0.14, worn=0.4, vary=0)

    s.use(paint)
    s.tube([(-r, 0, 0.98), *bend, (r, 0, 0.98)], thick, 18)
    s.use(P.steel(1))
    for sx in (-1, 1):
        s.lathe([(thick * 1.02, 0.95), (thick * 1.02, tall + 0.06), (thick * 0.9, tall + 0.08), (0.004, tall + 0.08)], 24, (sx * r, 0, 0), close=False)
    s.use(P.steel(0)).box((0, 0, 0.07), (0.92, 0.44, 0.18), 0.03)
    s.use(P.steel(1)).box((0, 0, 0.165), (0.70, 0.34, 0.05), 0.012)
    for x in (-0.36, 0.36):
        s.ball((x, -0.225, 0.07), 0.024, (1, 0.5, 1), 2)
    # a hammer across one leg, a bucket stuck to the other
    s.move((-side * r, -0.135, 0.72), (0, 0.35 * side, 0))
    s.use(timber("#d9594c", "#8d3630")).tube([(0, 0, -0.20), (0, 0, 0.12)], 0.022, 8)
    s.use(P.steel(1)).box((0, 0, 0.14), (0.20, 0.055, 0.065), 0.010)
    s.move((side * (r + thick + 0.12), -0.02, 0.66), (0, side * 1.45, 0))
    s.use(P.steel(1)).lathe([(0.075, -0.10), (0.11, 0.10), (0.118, 0.105), (0.106, 0.105), (0.075, -0.08)], 22, close=False)
    s.move((side * r * 0.98, -0.15, 0.96), (0, -0.7 * side, 0))
    s.use(P.steel(0)).box((0, 0, 0), (0.035, 0.018, 0.19), 0.006)
    s.lathe([(0.018, 0), (0.045, 0.004), (0.045, 0.022), (0.018, 0.026)], 6, (0, 0, 0.10))
    s.move()
    return s.mesh()


def lever(seed, on=True):
    """The lever that wakes the stair, thrown: a steel box, its arm out of a
    slot in the front; the bulb on its top `on` or still dark."""
    s = Shape("lever", seed)
    f = -0.18
    s.use(P.steel(0)).box((0.06, 0, 0.22), (0.46, 0.36, 0.40), 0.018)
    s.use(P.steel(1)).box((0.06, 0, 0.43), (0.50, 0.40, 0.045), 0.012)
    P.hazard(s, -0.15, 0.27, f - 0.016, 0.035, 0.09, 0.10)
    s.use(P.steel(1)).box((0.04, f - 0.006, 0.325), (0.33, 0.024, 0.115), 0.010)
    s.use(P.plain("#1b1d33")).box((0.04, f - 0.017, 0.325), (0.27, 0.008, 0.060), 0.003)
    for x in (-0.135, 0.255):
        for z in (0.165, 0.245):
            s.use(P.steel(1)).ball((x, f - 0.004, z), 0.014, (1, 0.6, 1), 1)
    s.use(P.copper()).tube([(0.055, f - 0.035, 0.325), (-0.20, f - 0.060, 0.80)], [0.030, 0.026], 12)
    s.use(hue("#e2604f", second="#f58c76", rough=0.3, worn=0.1, vary=0)).ball((-0.219, f - 0.060, 0.835), 0.062, n=3)
    s.use(P.iron()).lathe([(0.040, 0.45), (0.040, 0.47), (0.030, 0.478)], 20, (0.21, -0.06, 0))
    s.use(P.lit(P.EAST, 1.2) if on else P.dark_glass()).ball((0.21, -0.06, 0.487), 0.028, n=2)
    return s.mesh()


def cable(col):
    return lambda: hue(col, rough=0.4, mottle=0.06, worn=0.1, vary=0)


KINDS = {
    "washhouse": washhouse, "washingLine": washing_line, "laundryBasket": laundry_basket, "waterTank": water_tank, "acUnit": ac_unit, "warningCone": warning_cone,
    "blueLamp": partial(street_lamp, BLUE_LAMP), "goldLamp": partial(street_lamp, GOLD_LAMP), "deadLamp": partial(street_lamp, None),
    "copperHouse": partial(tall_house, "vault", "rust", True, "patina"), "darkHouse": partial(tall_house, "gable", "plum", False, "copper"), "darkCoilHouse": partial(tall_house, "spool", "slate", False, "copper"),
    "bluePuddle": partial(puddle, P.WEST_CORE), "goldPuddle": partial(puddle, P.EAST_CORE), "cableSpool": partial(spool, cable("#6f9cf0")), "goldSpool": partial(spool, cable("#f0c04e")),
    "tinBucket": tin_bucket, "bigTransformer": big_transformer, "signalPost": signal_post, "steelCrate": steel_crate, "capBank": cap_bank,
    "redMagnet": partial(magnet, ("#d8493f", "#f07a62"), -1), "blueMagnet": partial(magnet, ("#3f6cd8", "#6f98f2"), 1), "lever": lever, "ringCoil": coil,
}
# Where each kind's light is: a place at size 1, how strong, its colour.
LAMPS = {
    "blueLamp": ((LAMP_AT, 5.0, "#7fb0ff"),), "goldLamp": ((LAMP_AT, 5.5, "#ffb84a"),), "washhouse": (((0, -0.75, 0.55), 3.0, "#ffd08a"),), "copperHouse": (((0, -0.7, 0.4), 2.6, "#ffc06a"),),
    "signalPost": (((-0.04, -0.3, 1.18), 1.2, "#ffc050"),), "lever": (((0.2, -0.4, 0.34), 0.8, "#ffc050"),), "ringCoil": (((0, -0.4, 1.7), 5.0, "#86b8ff"),),
}
