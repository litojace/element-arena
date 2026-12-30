"""The Heights' things, as its layout names them
(trail/paint/heights/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

import nature
import things
from kit import TAU, Shape, hue, timber
from nature import leafy, leaves
from things import gold, rope

from . import palette as P
from .pillows import cloth, pillow_heap, pillow_roof


def marble(n=0):
    return hue((P.MARBLE, "#cfc2e8", P.MARBLE_SHADE)[n % 3], second=P.MARBLE_LIT, mottle=0.10, grain=16, worn=0.45, vary=0.03)


def glow(col=P.GLOW, power=1.0):
    return hue(col, second="#fff6d6", rough=0.5, glow=power, mottle=0.05, worn=0, vary=0)


def wood(n=0):
    return timber((P.WOOD, "#a87888")[n % 2], P.WOOD_DARK)


# ---- Pillow Port
def pillow_house(name, col, spots, nightcap, seed):
    """A round white house under a pillow, a round window and a round door."""
    s = Shape(name, seed)
    r = 0.385
    s.use(marble(0)).lathe([(r + 0.07, -0.06), (r + 0.07, 0.035), (r + 0.02, 0.05)], 40)
    s.use(hue(P.PLASTER, second=P.PLASTER_LIT, mottle=0.08, worn=0.2, vary=0.02))
    s.lathe([(r, 0.02), (r + 0.012, 0.15), (r - 0.005, 0.40), (r - 0.05, 0.56)], 44)
    front = lambda x: -math.sqrt(max(0.0, r * r - x * x))
    door(s, 0.13, front(0.13), 0.0)
    round_window(s, -0.17, front(-0.17), 0.30, 0.095)
    pillow_roof(s, 0.50, 0.60, 0.46, col, spots)
    if nightcap:
        s.use(hue(P.PLASTER, worn=0.3)).lathe([(0.065, 0.72), (0.065, 1.06), (0.082, 1.06), (0.082, 1.09)], 18, (0.22, 0.10, 0))
        s.use(cloth(P.PLUM)).tube([(0.22, 0.10, 1.07), (0.23, 0.10, 1.17), (0.30, 0.09, 1.23), (0.38, 0.07, 1.19), (0.41, 0.06, 1.10)], [0.098, 0.082, 0.056, 0.034, 0.018], 14)
        s.use(cloth(P.CREAM)).lathe([(0.088, 1.055), (0.112, 1.07), (0.112, 1.095), (0.09, 1.11)], 22, (0.22, 0.10, 0), close=False)
        s.ball((0.415, 0.06, 1.075), 0.036, n=2)
    return s.mesh()


def arch(x, z, half, tall, n=12):
    """The outline of a round-headed opening."""
    return [(x - half, z), (x + half, z)] + [(x + half * math.cos(a), z + tall - half + half * math.sin(a)) for a in [math.pi * i / n for i in range(n + 1)]]


def door(s, x, y, z, half=0.10, tall=0.31):
    s.use(marble(2)).slab(arch(x, z, half + 0.030, tall + 0.030), y - 0.035, y + 0.10)
    s.use(timber(P.DOOR, P.WOOD_DARK)).slab(arch(x, z, half, tall), y - 0.050, y + 0.05)
    s.use(gold()).ball((x - half * 0.55, y - 0.060, z + tall * 0.45), 0.015, n=2)
    s.use(marble(1)).box((x, y - 0.10, z + 0.005), (half * 2.5, 0.12, 0.035), 0.010)


def round_window(s, x, y, z, r):
    s.use(glow(power=0.75)).ball((x, y + 0.015, z), r, (1, 0.35, 1), 3)
    s.use(timber(P.DOOR, P.WOOD_DARK)).tube([(x + r * math.cos(a), y - 0.022, z + r * math.sin(a)) for a in [i * TAU / 24 for i in range(25)]], 0.017, 7)
    s.box((x, y - 0.032, z), (r * 1.9, 0.014, 0.014), 0.003)
    s.box((x, y - 0.032, z), (0.014, 0.014, r * 1.9), 0.003)


def puff_tree(tones, seed):
    """A round tree: leaves over soft puffs on a thin trunk."""
    s = Shape("puffTree", seed)
    leaf, r = leaves(tones), s.rnd
    lean = r.uniform(-0.05, 0.05)
    s.use(timber(P.BARK, "#43283c")).tube([(0, 0, -0.08), (lean * 0.5, 0, 0.20), (lean, 0, 0.52)], [0.062, 0.043, 0.036], 10)
    for i in range(4):
        a = i * TAU / 4 + 0.4
        s.tube([(0.02 * math.cos(a), 0.02 * math.sin(a), 0.06), (0.13 * math.cos(a), 0.13 * math.sin(a), -0.04)], [0.032, 0.008], 6)
    leafy(s, (lean, 0, 0.66), 0.27, leaf, (1.05, 1, 1), 190, (0.034, 0.056), -0.9)
    for i in range(9):
        a, up = i * 2.4, -0.45 + i * 0.155
        d = 0.19 * math.sqrt(max(0.05, 1 - up * up))
        leafy(s, (lean + d * math.cos(a), d * math.sin(a), 0.66 + 0.20 * up), 0.145, leaf, (1, 1, 0.95), 62, (0.034, 0.056), -0.7)
    return s.mesh()


def street_lamp(seed):
    """A crook of brass with a round lamp in its hand."""
    s = Shape("streetLamp", seed)
    x = -0.125
    s.use(marble(1)).lathe([(0.075, -0.04), (0.075, 0.03), (0.045, 0.06)], 18, (x, 0, 0))
    s.use(gold()).tube([(x, 0, 0.03), (x, 0, 0.66)] + [(x + 0.125 * (1 - math.cos(a)), 0, 0.66 + 0.19 * math.sin(a)) for a in [math.pi * i / 12 * 1.02 for i in range(1, 13)]], 0.020, 9)
    s.lathe([(0.030, 0.20), (0.040, 0.215), (0.030, 0.23)], 14, (x, 0, 0), close=False)
    s.lathe([(0.052, 0.0), (0.030, 0.035), (0.012, 0.05)], 16, (x + 0.25, 0, 0.605))
    s.use(glow(power=1.7)).ball((x + 0.25, 0, 0.545), 0.066, n=3)
    return s.mesh()


def crystals(seed):
    s = Shape("crystals", seed)
    s.use(hue(P.CRYSTAL, second="#f0e4ff", rough=0.18, glow=0.10, mottle=0.1, worn=0.6))
    for x, h, lean in ((0, 0.42, 0.0), (-0.09, 0.31, -0.22), (0.09, 0.32, 0.20), (-0.17, 0.20, -0.45), (0.17, 0.21, 0.42), (0.03, 0.22, 0.08)):
        s.crystal((x, -0.03 if x == 0.03 else 0.02, -0.03), 0.055 + 0.03 * h, h, (0.10, lean, 0))
    s.use(hue(P.ROCK, worn=0.4))
    for i in range(6):
        a = i * TAU / 6
        s.ball((0.19 * math.cos(a), 0.09 * math.sin(a), 0.0), 0.045, (1.2, 1, 0.6), 2, 0.3)
    return s.mesh()


def coil(seed):
    s = Shape("coil", seed)
    s.use(rope(P.BUTTER))
    for j in range(3):
        s.tube([((0.155 - 0.012 * j) * math.cos(a), (0.155 - 0.012 * j) * math.sin(a), 0.025 + 0.042 * j) for a in [i * TAU / 26 for i in range(27)]], 0.024, 8)
    s.tube([(0.15, -0.03, 0.03), (0.25, -0.09, 0.02), (0.33, -0.05, 0.02)], [0.024, 0.024, 0.018], 8)
    return s.mesh()


def bollard(seed):
    s = Shape("bollard", seed)
    s.use(wood(0)).tube([(0, 0, -0.5), (0, 0, 0.32)], [0.068, 0.060], 14)
    s.use(wood(1)).lathe([(0.072, 0.31), (0.072, 0.345), (0.02, 0.36)], 14)
    s.use(rope(P.BUTTER))
    for j in range(3):
        s.lathe([(0.062, 0.19 + 0.034 * j - 0.014), (0.080, 0.19 + 0.034 * j), (0.062, 0.19 + 0.034 * j + 0.014)], 16, close=False)
    return s.mesh()


# Where the airship's gondola is held, across and up at size 1 (moorings.ts).
CLEATS = ((-0.42, 0.055), (0.27, 0.055))


def airship(seed):
    """Skye's: a striped envelope, a nightcap for its nose, a small gondola."""
    s = Shape("airship", seed)
    cx, cz, R, half = -0.10, 0.82, 0.325, 0.84
    prof = lambda u: R * (1 - abs(u) ** 2.3) ** 0.55
    n, gores = 48, 40
    for g in range(16):  # stripes round it
        u0, u1 = -1 + 2 * g / 16, -1 + 2 * (g + 1) / 16
        s.use(cloth(P.LILAC if g % 2 else P.CREAM))
        s.sheet([[(cx + u * half, prof(u) * math.cos(a), cz + prof(u) * math.sin(a)) for a in [i * TAU / n for i in range(n + 1)]] for u in [u0 + (u1 - u0) * k / 3 for k in range(4)]][::-1])
    s.use(gold())
    for u in (-0.72, -0.25, 0.25, 0.60):
        s.tube([(cx + u * half, (prof(u) + 0.006) * math.cos(a), cz + (prof(u) + 0.006) * math.sin(a)) for a in [i * TAU / 30 for i in range(31)]], 0.014, 7)
    # the nightcap
    s.use(cloth(P.PLUM)).sheet([[(cx + u * half * 1.012, (prof(u) + 0.014) * math.cos(a), cz + (prof(u) + 0.014) * math.sin(a) + 0.02 * (u - 0.6)) for a in [i * TAU / n for i in range(n + 1)]] for u in (0.60, 0.68, 0.76, 0.84, 0.92, 0.985)][::-1])
    tip = cx + half * 0.97
    s.tube([(tip - 0.03, 0, cz + 0.02), (tip + 0.09, 0, cz + 0.03), (tip + 0.19, -0.02, cz - 0.03), (tip + 0.235, -0.03, cz - 0.10)], [0.14, 0.085, 0.045, 0.020], 14)
    s.use(cloth(P.CREAM)).ball((tip + 0.24, -0.03, cz - 0.135), 0.045, n=3)
    # its tail: fins and a slow propeller
    s.use(cloth(P.BUTTER))
    back = cx - half
    s.slab([(back + 0.22, cz + 0.14), (back - 0.06, cz + 0.33), (back - 0.07, cz + 0.05)], -0.014, 0.014)
    s.slab([(back + 0.22, cz - 0.14), (back - 0.07, cz - 0.05), (back - 0.06, cz - 0.33)], -0.014, 0.014)
    s.use(gold()).tube([(back + 0.02, 0, cz), (back - 0.11, 0, cz)], 0.020, 8)
    s.use(wood(1))
    for a in (0.5, 0.5 + math.pi):
        s.ball((back - 0.11, 0.10 * math.cos(a), cz + 0.10 * math.sin(a)), 0.10, (0.18, 0.55 * abs(math.cos(a)) + 0.35, 0.55 * abs(math.sin(a)) + 0.45), 2)
    # the gondola, on its ropes
    gx = -0.075
    s.use(rope(P.BUTTER))
    for x in (-0.24, 0.24):
        for y in (-0.10, 0.10):
            for dx in (-0.09, 0.09):
                s.tube([(gx + x, y, 0.21), (gx + x + dx, y * 1.6, 0.54)], 0.009, 5)
    s.use(timber(P.PLUM, "#3a2c6c"))
    s.sheet([[(gx + x * w, y * w, z) for x, y in [(0.36 * math.copysign(abs(math.cos(a)) ** 0.7, math.cos(a)), 0.15 * math.copysign(abs(math.sin(a)) ** 0.7, math.sin(a))) for a in [i * TAU / 32 for i in range(33)]]] for w, z in ((0.35, 0.0), (0.78, 0.02), (0.94, 0.09), (1.0, 0.19))])
    s.use(gold()).tube([(gx + 0.365 * math.copysign(abs(math.cos(a)) ** 0.7, math.cos(a)), 0.155 * math.copysign(abs(math.sin(a)) ** 0.7, math.sin(a)), 0.195) for a in [i * TAU / 32 for i in range(33)]], 0.016, 7)
    s.use(glow(power=0.9))
    for k in range(4):
        s.ball((gx - 0.18 + 0.12 * k, -0.140, 0.115), 0.024, (1, 0.5, 1), 2)
    return s.mesh()


def moorings(placements, at_of):
    """The ropes from the airship's gondola to the two posts under it.
    `at_of` gives where a placement stands."""
    ship = next(p for p in placements if p["kind"] == "airship")
    posts = sorted((p for p in placements if p["kind"] == "bollard"), key=lambda p: p["x"])
    if len(posts) != len(CLEATS):
        raise ValueError(f"heights: the airship needs {len(CLEATS)} posts to moor to, the layout has {len(posts)}")
    s = Shape("moorings")
    s.use(rope(P.BUTTER))
    x, y, z = at_of(ship)
    for (cx, cz), p in zip(CLEATS, posts):
        px, py, pz = at_of(p)
        a, b = (x + cx * ship["k"], y - 0.10, z + (cz + 0.13) * ship["k"]), (px, py - 0.05, pz + 0.23)
        s.tube([tuple(a[i] + (b[i] - a[i]) * u - (0.16 * 4 * u * (1 - u) if i == 2 else 0) for i in range(3)) for u in [k / 12 for k in range(13)]], 0.012, 6)
    return s.mesh()


# ---- the sheep field
def cloud_sheep(seed):
    """Asleep on its feet's fold: wool in puffs, a dark dozing face."""
    s = Shape("cloudSheep", seed)
    s.use(hue("#fff8f4", second="#f0e2f4", rough=1, mottle=0.05, bump=0.3, grain=22, worn=0, vary=0.02))
    s.ball((0.05, 0, 0.21), 0.225, (1.32, 0.9, 0.86), 3, 0.08)
    for i in range(30):
        a, up = i * 2.4, 1 - 1.6 * (i + 0.5) / 30
        d = math.sqrt(max(0.0, 1 - up * up))
        s.ball((0.05 + 0.27 * d * math.cos(a), 0.18 * d * math.sin(a), 0.21 + 0.165 * up), 0.078, n=2)
    face = hue("#5a4888", second="#6d5aa0", mottle=0.06, worn=0.1, vary=0)
    s.use(face).ball((-0.26, -0.10, 0.165), 0.090, (1.0, 0.95, 1.1), 3)
    for sx in (-1, 1):
        s.ball((-0.26 + sx * 0.10, -0.07, 0.205), 0.042, (1.4, 0.6, 0.6), 2)
        s.use(hue("#efe4ff", worn=0, vary=0)).tube([(-0.26 + sx * 0.038 + dx, -0.187 - 0.004 * (1 - abs(dx) / 0.022), 0.172 - dz) for dx, dz in ((-0.022, 0), (0, 0.010), (0.022, 0))], 0.0045, 5)
        s.use(face)
    s.use(hue("#fff8f4", worn=0, vary=0.02))
    for x, y in ((-0.29, -0.08), (-0.24, -0.09), (-0.265, -0.05)):
        s.ball((x, y, 0.262), 0.045, n=2)
    s.use(face)
    for x in (-0.10, 0.20):
        s.ball((x, -0.17, 0.035), 0.042, (1.5, 1, 0.8), 2)
    return s.mesh()


def pasture(seed):
    """A low rail fence, a shepherd's crook leaning on its west end."""
    s = Shape("pasture", seed)
    for i in range(6):
        x = -0.42 + i * 0.20
        s.use(wood(i)).tube([(x, 0, -0.06), (x + s.rnd.uniform(-0.01, 0.01), 0, 0.32)], [0.030, 0.026], 9)
    for z in (0.13, 0.24):
        s.use(wood(1)).tube([(-0.46, -0.032, z), (0.62, -0.032, z + 0.006)], 0.019, 8)
    s.use(gold()).tube([(-0.50, -0.10, -0.02), (-0.53, -0.04, 0.60)] + [(-0.45 - 0.08 * math.cos(a), -0.035, 0.62 + 0.09 * math.sin(a)) for a in [math.pi * i / 9 * 1.25 for i in range(1, 10)]], 0.017, 8)
    return s.mesh()


def pond(seed):
    """The pond somebody dreamt: a rim of smooth stones round still water."""
    s = Shape("pond", seed)
    w, d, mid = 0.47, 0.56, 0.56
    s.use(hue("#6f7fd8", second="#9db4f4", rough=0.08, mottle=0.12, worn=0, vary=0))
    s.sheet([[(k * w * math.cos(a), mid + k * d * math.sin(a), 0.018) for a in [i * TAU / 40 for i in range(41)]] for k in (0.97, 0.6, 0.3, 0.01)])
    s.use(hue("#c9d6ff", rough=0.1, worn=0, vary=0))
    for k in (0.32, 0.62):
        s.tube([(k * w * math.cos(a), mid + k * d * math.sin(a), 0.021) for a in [i * TAU / 40 for i in range(41)]], 0.006, 5)
    for i in range(24):
        a = i * TAU / 24
        s.use(marble(i)).ball((w * math.cos(a), mid + d * math.sin(a), 0.012), s.rnd.uniform(0.050, 0.068), (1.25, 1, 0.65), 2, 0.2)
    s.use(hue("#6fb98f", second="#9ad6a4", worn=0.2))
    for x, y, r in ((-0.20, 0.42, 0.075), (0.20, 0.72, 0.085), (0.13, 0.36, 0.055)):
        s.lathe([(r, 0.022), (r * 0.9, 0.032), (0.005, 0.028)], 18, (x, y, 0))
    s.use(hue(P.ROSE, second="#fff0f4", worn=0))
    for p in range(6):
        s.ball((0.20 + 0.026 * math.cos(p * TAU / 6), 0.72 + 0.026 * math.sin(p * TAU / 6), 0.055), 0.024, (1, 1, 1.1), 1)
    return s.mesh()


# ---- the star garden
def observatory(seed):
    """A round tower of pale stone, a gilded dome, its telescope out."""
    s = Shape("observatory", seed)
    r = 0.44
    s.use(marble(1)).lathe([(r + 0.07, -0.05), (r + 0.07, 0.04), (r + 0.02, 0.055)], 44)
    s.use(hue(P.MARBLE, second=P.MARBLE_LIT, blocks=(0.21, 0.105, P.MARBLE_SHADE, r), mottle=0.10, worn=0.3, vary=0))
    s.lathe([(r, 0.04), (r - 0.03, 0.68)], 48)
    front = lambda x: -math.sqrt(max(0.0, (r - 0.012) ** 2 - x * x))
    door(s, 0.0, front(0.0), 0.05, 0.095, 0.27)
    for x in (-0.24, 0.24):
        y = front(x)
        s.use(marble(2)).slab(arch(x, 0.35, 0.058, 0.19), y - 0.030, y + 0.09)
        s.use(glow(power=0.8)).slab(arch(x, 0.365, 0.040, 0.155), y - 0.042, y + 0.05)
        s.use(marble(2)).box((x, y - 0.03, 0.345), (0.15, 0.06, 0.024), 0.006)
    s.use(gold()).lathe([(r - 0.03, 0.66), (r + 0.045, 0.675), (r + 0.045, 0.72), (r - 0.02, 0.735)], 48, close=False)
    dome = lambda t, k=1.0: ((r - 0.005) * k * math.cos(t), 0.72 + 0.46 * k * math.sin(t))
    s.use(hue(P.PLUM, second="#8a76cc", rough=0.45, mottle=0.12, worn=0.3, vary=0)).lathe([dome(i * math.pi / 2 / 12 * 0.995) for i in range(13)], 48)
    s.use(gold())
    for i in range(12):
        a = i * TAU / 12 + 0.13
        s.tube([(dome(t, 1.004)[0] * math.cos(a), dome(t, 1.004)[0] * math.sin(a), dome(t, 1.004)[1]) for t in [m * 1.5 / 8 for m in range(9)]], 0.0085, 5)
    s.ball((0, 0, 1.19), 0.035, n=2)
    # the slit, and the telescope through it
    way = (-0.52, -0.30, 0.80)
    at = lambda q: (-0.13 + way[0] * q, -0.16 + way[1] * q, 0.96 + way[2] * q)
    s.use(hue("#2c2252", worn=0)).ball((-0.17, -0.20, 0.99), 0.145, (0.9, 0.8, 1.15), 3)
    s.use(marble(0)).tube([at(0.0), at(0.30)], 0.072, 18)
    s.tube([at(0.28), at(0.42)], 0.088, 18)
    s.use(gold())
    for q in (0.10, 0.29, 0.415):
        s.tube([at(q - 0.012), at(q + 0.012)], 0.097 if q > 0.2 else 0.080, 18)
    s.use(hue("#a8c4ff", rough=0.05, glow=0.2, worn=0)).tube([at(0.42), at(0.431)], 0.074, 18)
    return s.mesh()


def star_globe(seed):
    """The night sky in brass rings on a marble foot."""
    s = Shape("starGlobe", seed)
    s.use(marble(0)).lathe([(0.20, -0.03), (0.20, 0.03), (0.12, 0.06), (0.062, 0.14), (0.052, 0.28), (0.09, 0.34)], 28)
    c = (0, 0, 0.62)
    s.use(hue(P.PLUM, second="#3d3180", rough=0.3, mottle=0.14, worn=0)).ball(c, 0.185, n=4)
    s.use(hue("#fff2b8", glow=0.7, worn=0, vary=0))
    for i in range(30):
        a, up = i * 2.4, 1 - 2 * (i + 0.5) / 30
        d = math.sqrt(1 - up * up)
        s.ball((0.186 * d * math.cos(a), 0.186 * d * math.sin(a), 0.62 + 0.186 * up), 0.010 if i % 4 else 0.017, n=1)
    s.use(gold())
    for tilt, turn, r, thick in ((0.0, 0.0, 0.285, 0.019), (1.15, 0.35, 0.262, 0.015), (1.75, -0.45, 0.245, 0.012)):
        s.move(c, (tilt, turn, 0))
        s.tube([(r * math.cos(a), 0, r * math.sin(a)) for a in [i * TAU / 48 for i in range(49)]], thick, 8)
    s.move()
    s.tube([(-0.09, 0, 0.43), (0.09, 0, 0.81)], 0.010, 6)
    return s.mesh()


def mortar(seed):
    """The great mortar the sleeping powder is ground in, its pestle by it."""
    s = Shape("mortar", seed)
    s.use(timber("#8f6070", P.WOOD_DARK)).lathe([(0.185, -0.03), (0.195, 0.03), (0.145, 0.12), (0.150, 0.17), (0.235, 0.32), (0.255, 0.395), (0.225, 0.40), (0.205, 0.345)], 34, (-0.06, 0, 0), close=False)
    s.use(gold())
    for z, r in ((0.125, 0.152), (0.375, 0.258)):
        s.lathe([(r, z - 0.012), (r + 0.012, z), (r, z + 0.012)], 34, (-0.06, 0, 0), close=False)
    s.use(hue("#f6ecff", second="#dcc8ff", worn=0, mottle=0.08)).ball((-0.06, 0, 0.35), 0.215, (1, 1, 0.24), 3, 0.08)
    s.use(wood(1)).tube([(0.17, -0.08, -0.01), (0.255, 0.02, 0.55)], 0.027, 10)
    s.move((0.27, 0.04, 0.60), (0.12, 0.16, 0))
    s.use(timber("#a87888", P.WOOD_DARK)).tube([(-0.13, 0, 0), (0.13, 0, 0)], 0.076, 18)
    s.move()
    return s.mesh()


# ---- afloat
def islet(s, r, deep, tuft=True):
    """A small floating stone: turf over a hanging root of rock."""
    s.use(hue(P.ROCK, second=P.ROCK_LIT, strata=(P.ROCK_DEEP, 9), mottle=0.18, worn=0.35, vary=0.02))
    s.lathe([(0.02, -deep), (r * 0.22, -deep * 0.74), (r * 0.48, -deep * 0.44), (r * 0.80, -deep * 0.18), (r, -0.02)], 20, wobble=0.30, smooth=False)
    for i in range(5):
        a = i * TAU / 5 + 0.3
        q = r * s.rnd.uniform(0.35, 0.62)
        h = deep * s.rnd.uniform(0.35, 0.7)
        s.lathe([(0.01, -h - deep * 0.16), (r * 0.12, -h * 0.6), (r * 0.24, -deep * 0.10)], 9, (q * math.cos(a), q * math.sin(a), 0), wobble=0.3, smooth=False)
    s.use(hue(P.GRASS, second=P.GRASS_LIT, mottle=0.16, grain=26, bump=0.5, worn=0.1, vary=0.02))
    s.lathe([(r * 1.0, -0.055), (r * 1.05, -0.015), (r * 0.98, 0.022), (r * 0.6, 0.045), (0.02, 0.055)], 34, wobble=0.05)
    if tuft:
        for i in range(34):
            a = i * TAU / 34
            s.crystal((r * 1.03 * math.cos(a), r * 1.03 * math.sin(a), -0.02), 0.030, -s.rnd.uniform(0.05, 0.11), n=4)


def perch(seed):
    """Auralynx's lookout: a floating stone with a cairn on it."""
    s = Shape("perch", seed)
    s.move((0, 0, 0.56))
    islet(s, 0.56, 0.52)
    s.move((0.30, 0.05, 0.60))
    for i, r in enumerate((0.105, 0.080, 0.060, 0.040)):
        s.use(marble(i)).ball((0.01 * (-1) ** i, 0, 0.05 + sum((0.105, 0.080, 0.060, 0.040)[:i]) * 1.05), r, (1.2, 1, 0.62), 3, 0.15)
    s.move()
    return s.mesh()


def kinds():
    house = lambda name, col, spots=None, cap=False: partial(pillow_house, name, col, spots, cap)
    return {
        "airship": airship, "bollard": bollard, "barrel": lambda seed: things.barrel(seed, "#a87888"), "coil": coil,
        "roseHouse": house("roseHouse", P.ROSE, None, True), "mintHouse": house("mintHouse", P.MINT, P.CREAM), "lilacHouse": house("lilacHouse", P.LILAC),
        "crystals": crystals, "puffTree": lambda seed: puff_tree(P.TEAL_LEAF if seed % 2 else P.VIOLET_LEAF, seed), "perch": perch, "streetLamp": street_lamp,
        "cloudSheep": cloud_sheep, "pasture": pasture, "pond": pond, "observatory": observatory, "starGlobe": star_globe, "mortar": mortar, "pillows": pillow_heap,
    }


# Where each kind's flames are: a place at size 1, and how strong.
LAMPS = {
    "streetLamp": (((0.125, -0.12, 0.50), 2.2),),
    "roseHouse": (((-0.17, -0.62, 0.28), 1.0),), "mintHouse": (((-0.17, -0.62, 0.28), 1.0),), "lilacHouse": (((-0.17, -0.62, 0.28), 1.0),),
    "observatory": (((0, -0.70, 0.35), 1.0),),
}
