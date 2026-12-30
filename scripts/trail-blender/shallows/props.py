"""The Shallows' things, as its layout names them
(trail/paint/shallows/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

import houses
import nature
import things
from houses import Make, Size
from kit import TAU, Shape, hue, timber

from . import palette as P
from .deck import rope_, ruin, weathered


# ---- Driftdock's houses
LIFT = 0.30  # how high they stand on their stilts: over the highest tide


def make(wall, roof, dark, door):
    return Make(wall=hue(wall, second="#e2d6bd", mottle=0.08, worn=0.35, wood=False, vary=0.02), trim=hue(P.SHELL, mottle=0.05, worn=0.2, vary=0.02),
                roof=hue(roof, second=dark, mottle=0.14, worn=0.4, vary=0.02), ridge=hue(dark, mottle=0.1, worn=0.4, vary=0.02),
                door=timber(door, vary=0.02), glass=hue("#5fb4c8", second="#8fd6de", rough=0.2, mottle=0.1, worn=0, vary=0), stilt=weathered(2))


def on_roof(s, size, band, aground):
    """The boat the great wave left up there, keel over the ridge, leaning on
    the near slope and roped to it."""
    if not aground:
        return
    top = size.lift + size.wall + size.roof
    s.move((-0.04, -0.085, top - 0.055), (0.42, 0.05, 0.03))
    things.hull(s, 0.62, 0.23, 0.12, band)
    s.move()
    s.use(rope_())
    lean = size.roof / (size.deep / 2)
    for x in (-0.17, 0.13):
        s.tube([(x, 0.10, top - 0.03), (x, 0.0, top + 0.075), (x, -0.14, top + 0.045), (x, -0.215, top - 0.215 * lean + 0.035), (x + 0.01, -size.deep / 2 + 0.02, top - size.roof + 0.05)], 0.0085, 6)


def porch(s, size, u, wide):
    """A few planks before the door, on two posts of their own."""
    s.use(weathered(1))
    n = round(wide / 0.09)
    for i in range(n):
        s.box((u + ((i + 0.5) / n - 0.5) * wide, -size.deep / 2 - 0.11, size.lift - 0.01), (wide / n - 0.008, 0.24, 0.024), 0.004)
    s.use(weathered(2))
    for x in (u - wide / 2 + 0.03, u + wide / 2 - 0.03):
        s.tube([(x, -size.deep / 2 - 0.20, -0.12), (x, -size.deep / 2 - 0.20, size.lift)], 0.02, 8)


def house(aground, seed):
    size, m = Size(0.94, 0.46, 0.38, 0.22, LIFT, 0.05), make("#f3e7cf", P.CORAL, "#b9533f", "#4f8fae")
    s = houses.house(Shape("house", seed), size, m)
    houses.door(s, size, m, -0.02)
    porch(s, size, -0.02, 0.34)
    for u in (-0.29, 0.27):
        houses.window(s, size, m, u, 0.20, 0.14, 0.16, shutters=hue(P.BLUE, worn=0.4, vary=0.02), box="#ef8fa0")
    houses.chimney(s, 0.28, 0.08, LIFT + 0.43, 0.28, hue("#c9a184", second="#a97f66", blocks=(0.06, 0.035, "#8a6a58", 0)), hue("#8f6a58"))
    return s.mesh()


def harbor_house(aground, seed):
    size, m = Size(0.80, 0.46, 0.54, 0.24, LIFT, 0.05), make("#f6ead4" if seed % 2 else "#cfe0e6", P.TEAL, "#2c7770", "#a8623f")
    s = houses.house(Shape("harborHouse", seed), size, m)
    houses.door(s, size, m, 0.20)
    porch(s, size, 0.20, 0.30)
    houses.window(s, size, m, -0.16, 0.28, 0.21, 0.19, shutters=hue(P.TEAL, worn=0.4, vary=0.02), box="#ffd65b")
    # a net hung out to dry, and its floats
    s.use(rope_())
    for i in range(5):
        x = -0.35 + i * 0.075
        s.tube([(x, -0.275, LIFT + 0.12), (x + 0.02, -0.285, LIFT - 0.03 * math.sin(i * 0.8))], 0.004, 4)
    s.tube([(-0.37, -0.28, LIFT + 0.12), (-0.21, -0.29, LIFT + 0.10), (-0.04, -0.28, LIFT + 0.12)], 0.006, 5)
    for i in range(3):
        s.use(hue((P.CORAL, "#fff6e2")[i % 2])).ball((-0.33 + i * 0.12, -0.30, LIFT + 0.105), 0.019, n=2)
    on_roof(s, size, "#e8b04e", aground)
    return s.mesh()


def boat_house(aground, seed):
    size, m = Size(0.86, 0.50, 0.52, 0.26, LIFT, 0.05), make("#9cc3d4", P.OCHRE, "#b97c30", "#7a5638")
    s = houses.house(Shape("boatHouse", seed), size, m)
    # its wide doors, and a slip down to the water
    for u in (-0.165, 0.025):
        houses.door(s, size, m, u, 0.17, 0.29)
    s.use(weathered(1))
    for i in range(7):
        s.box((-0.07, -0.34 - i * 0.062, LIFT - 0.025 - i * 0.055), (0.44, 0.055, 0.022), 0.004, (0.72, 0, 0))
    s.use(weathered(2))
    for x in (-0.27, 0.13):
        s.tube([(x, -0.30, LIFT - 0.02), (x, -0.78, LIFT - 0.44)], 0.02, 6)
    houses.window(s, size, m, 0.29, 0.29, 0.15, 0.17)
    s.use(hue("#e9573f", worn=0.3)).lathe([(0.052, 0), (0.066, 0.012), (0.052, 0.024), (0.040, 0.012), (0.052, 0)], 20, close=False)
    on_roof(s, size, "#dd7157", aground)
    return s.mesh()


def bakery(aground, seed):
    size, m = Size(0.92, 0.48, 0.52, 0.25, LIFT, 0.05), make("#8fd0c0", P.CORAL, "#b9533f", "#c9784f")
    s = houses.house(Shape("bakery", seed), size, m)
    houses.door(s, size, m, 0.30)
    porch(s, size, 0.02, 0.86)
    houses.window(s, size, m, -0.13, 0.22, 0.42, 0.20)
    houses.awning(s, size, -0.13, 0.43, 0.60, 0.17, ("#f08a7c", "#fff6e2"))
    # bread on the counter, and a hanging sign: a shell bun
    s.use(weathered(1)).box((-0.13, -0.34, LIFT + 0.10), (0.54, 0.10, 0.03), 0.006)
    for i in range(5):
        s.use(hue(("#d99a55", "#c8843f")[i % 2], worn=0.2)).ball((-0.33 + i * 0.10, -0.34, LIFT + 0.132), 0.036, (1.15, 0.8, 0.8), 2)
    s.use(weathered(2)).tube([(0.42, -0.27, LIFT + 0.45), (0.42, -0.42, LIFT + 0.45)], 0.010, 6)
    s.use(hue("#e8b46a", second="#c98a45", worn=0.3)).ball((0.42, -0.40, LIFT + 0.365), 0.062, (1, 0.45, 0.85), 3)
    s.use(hue("#a9683a", worn=0))
    for a in (-0.5, 0, 0.5):
        s.tube([(0.42, -0.429, LIFT + 0.32), (0.42 + 0.045 * math.sin(a), -0.429, LIFT + 0.32 + 0.085 * math.cos(a))], 0.005, 4)
    houses.chimney(s, -0.27, 0.09, LIFT + 0.59, 0.28, hue("#c9a184", second="#a97f66", blocks=(0.06, 0.035, "#8a6a58", 0)), hue("#8f6a58"))
    on_roof(s, size, "#5f9cc4", aground)
    return s.mesh()


# ---- on the boardwalk
def lamp_post(seed):
    s = Shape("lampPost", seed)
    s.use(weathered(2)).box((0, 0, 0.03), (0.20, 0.20, 0.07), 0.012)
    s.tube([(0, 0, 0), (0.008, 0, 0.6), (0, 0, 1.24)], [0.045, 0.040, 0.036], 10)
    s.tube([(0, 0, 1.13), (0.13, 0, 1.17), (0.24, 0, 1.15)], 0.020, 8)
    s.tube([(0.01, 0, 0.95), (0.13, 0, 1.15)], 0.014, 7)
    s.use(rope_())
    for z in (0.93, 0.95, 0.97):
        s.lathe([(0.040, z - 0.010), (0.049, z), (0.040, z + 0.010)], 12, close=False)
    s.ball((0, 0, 1.25), 0.045, (1, 1, 0.6), 2)
    s.use(things.iron()).tube([(0.23, 0, 1.15), (0.23, 0, 1.08)], 0.006, 5)
    s.lathe([(0.012, 1.085), (0.060, 1.05), (0.064, 1.035)], 8, (0.23, 0, 0), smooth=False)
    s.lathe([(0.056, 0.90), (0.060, 0.885), (0.03, 0.87)], 8, (0.23, 0, 0), smooth=False)
    s.use(things.lantern_glass(glow=0.7)).lathe([(0.044, 0.90), (0.048, 0.97), (0.044, 1.036)], 8, (0.23, 0, 0), smooth=False)
    s.use(things.iron())
    for i in range(4):
        a = (i + 0.5) * TAU / 4
        s.tube([(0.23 + 0.050 * math.cos(a), 0.050 * math.sin(a), 0.895), (0.23 + 0.050 * math.cos(a), 0.050 * math.sin(a), 1.04)], 0.006, 4)
    return s.mesh()


def crab_pot(seed):
    """A wicker trap: hoops over a flat floor, laced."""
    s = Shape("crabPot", seed)
    s.use(timber("#8f6440")).box((0, 0, 0.015), (0.38, 0.22, 0.03), 0.006)
    s.use(timber("#b98a58"))
    for i in range(7):
        x = (i / 6 - 0.5) * 0.35
        s.tube([(x, 0.105 * math.cos(a), 0.02 + 0.155 * math.sin(a)) for a in [k * math.pi / 9 for k in range(10)]], 0.0095, 6)
    s.use(rope_())
    for k in range(1, 9):
        a = k * math.pi / 9
        s.tube([(-0.178, 0.108 * math.cos(a), 0.02 + 0.160 * math.sin(a)), (0.178, 0.108 * math.cos(a), 0.02 + 0.160 * math.sin(a))], 0.0055, 5)
    s.use(hue(P.CORAL)).ball((0.15, -0.14, 0.035), 0.035, n=2)
    s.use(rope_()).tube([(0.14, -0.13, 0.05), (0.10, -0.11, 0.10), (0.05, -0.08, 0.14)], 0.006, 5)
    return s.mesh()


def mooring(seed):
    """Three bollards along the edge with a slack rope between them."""
    s = Shape("mooring", seed)
    xs = (-0.46, 0.0, 0.46)
    s.use(weathered(2))
    for x in xs:
        s.tube([(x, 0, -0.05), (x, 0, 0.20)], 0.042, 10)
        s.lathe([(0.050, 0.17), (0.058, 0.19), (0.050, 0.215), (0.02, 0.228)], 12, (x, 0, 0))
    s.use(rope_())
    for a, b in zip(xs, xs[1:]):
        s.tube([(a + (b - a) * u, -0.012, 0.13 - 0.085 * math.sin(math.pi * u)) for u in [i / 12 for i in range(13)]], 0.014, 7)
    for x in xs:
        for z in (0.115, 0.14):
            s.lathe([(0.042, z - 0.013), (0.056, z), (0.042, z + 0.013)], 12, (x, 0, 0), close=False)
    return s.mesh()


# ---- what the tide goes over
def blade(s, x, y, h, a, lean, wide):
    """One long leaf, bending over at its tip."""
    ca, sa = math.cos(a), math.sin(a)
    rows = []
    for i in range(6):
        u = i / 5
        out, k = lean * h * u ** 2, wide * (1 - u ** 1.6) + 0.001
        rows.append([(x + ca * out - 0.8 * k, y + sa * out, h * u * (1 - 0.22 * lean * u)), (x + ca * out, y + sa * out - 0.35 * k, h * u * (1 - 0.22 * lean * u)), (x + ca * out + 0.8 * k, y + sa * out, h * u * (1 - 0.22 * lean * u))])
    s.sheet(rows)


def reeds(name, wide, tall, many, seed):
    s = Shape(name, seed)
    r = s.rnd
    greens = [hue(c, worn=0, mottle=0.14, vary=0.05) for c in ("#5f8a43", "#7ba04c", "#4b7440", "#96ad58")]
    for _ in range(many * 5):
        s.use(greens[r.randrange(4)])
        blade(s, r.gauss(0, wide * 0.20), r.gauss(0, wide * 0.10), tall * r.uniform(0.5, 0.95), r.uniform(0, TAU), r.uniform(0.15, 0.6), 0.013)
    for _ in range(many):
        x, y, h = r.gauss(0, wide * 0.20), r.gauss(0, wide * 0.09), tall * r.uniform(0.80, 1.06)
        dx = r.uniform(-0.04, 0.04)
        s.use(greens[1]).tube([(x, y, 0), (x + dx * 0.4, y, h * 0.6), (x + dx, y, h)], 0.006, 5)
        s.use(hue("#7d4f30", second="#5e3a25", grain=60, worn=0)).tube([(x + dx * 0.86, y, h * 0.80), (x + dx * 0.90, y, h * 0.83), (x + dx * 0.97, y, h * 0.94), (x + dx, y, h * 0.96)], [0.008, 0.020, 0.020, 0.006], 8)
    return s.mesh()


def lily_pan(seed):
    s = Shape("lilyPan", seed)
    r = s.rnd
    for i, (x, y, q) in enumerate(((-0.30, 0.55, 0.21), (0.14, 0.72, 0.17), (0.02, 0.28, 0.24), (0.42, 0.42, 0.18), (-0.44, 0.92, 0.12), (0.38, 0.92, 0.11))):
        notch = r.uniform(0, TAU)
        s.use(hue(("#6fae5a", "#86bd62", "#5c9d57")[i % 3], second="#a9cf74", mottle=0.12, worn=0, tips=("#c4d97f", q * 0.8, q)))
        spokes = [notch + 0.18 + k * (TAU - 0.36) / 26 for k in range(27)]
        rows = [[(x + q * u * math.cos(a), y + q * u * 1.55 * math.sin(a), 0.010 + 0.022 * u ** 6 + 0.004 * math.cos(a * 9)) for a in spokes] for u in (0.02, 0.5, 0.88, 1.0)]
        s.sheet([w[::-1] for w in rows])
        if i in (0, 3):
            for ring, (count, long, up) in enumerate(((9, 0.085, 0.5), (7, 0.065, 1.1))):
                s.use(hue(("#f6a8bd", "#ffd9e2")[ring], worn=0, mottle=0.05))
                for k in range(count):
                    a = (k + ring * 0.5) * TAU / count
                    s.ball((x + 0.04 * math.cos(a), y + 0.04 * math.sin(a), 0.045 + ring * 0.018), long / 2, (0.55 + 0.45 * abs(math.cos(a)), 0.55 + 0.45 * abs(math.sin(a)), 0.45 + 0.4 * up), 2)
            s.use(hue("#ffcf4a", worn=0)).ball((x, y, 0.075), 0.026, n=2)
    return s.mesh()


def shell(s, at, r, lift, tilt, colours, ribs=9):
    """A fan shell: ribs from its hinge to a scalloped edge."""
    rows, n = [], ribs * 4
    for j in range(7):
        u = j / 6
        row = []
        for i in range(n + 1):
            a = math.radians(-68 + 136 * i / n)
            rib = 0.5 + 0.5 * math.cos((i / 4) * TAU)
            d = r * u * (1 + 0.05 * rib)
            x, h = d * math.sin(a), d * math.cos(a)
            bulge = r * 0.30 * math.sin(math.pi * min(1, u * 0.9)) * (0.85 + 0.2 * rib)
            row.append((at[0] + x, at[1] + math.cos(tilt) * h - math.sin(tilt) * bulge * lift, at[2] + math.sin(tilt) * h + math.cos(tilt) * bulge * lift))
        rows.append(row)
    for a, b, c in ((0, 3, colours[0]), (2, 5, colours[1]), (4, 7, colours[2])):
        s.use(hue(c, mottle=0.06, worn=0.3, vary=0.03)).sheet(rows[a:b + 0] if b == 7 else rows[a:b + 1])


def pearl_clam(seed):
    s = Shape("pearlClam", seed)
    pinks = ("#e58f86", "#f3b9a8", "#fde3d4")
    shell(s, (0, 0.10, 0.05), 0.38, -1, math.radians(74), pinks)
    s.move((0, 0.10, 0.05), (0, 0, math.pi))
    shell(s, (0, 0, 0), 0.33, -1, math.radians(6), pinks)
    s.move()
    s.use(hue("#f7c6c0", second="#fbe4dc", mottle=0.06, worn=0)).ball((0, -0.06, 0.055), 1, (0.21, 0.15, 0.05), 3, 0.1)
    s.use(hue("#fdfbf4", second="#e3eef4", rough=0.12, mottle=0.02, worn=0, glow=0.08)).ball((0, -0.07, 0.145), 0.083, n=4)
    return s.mesh()


def scallop(seed):
    s = Shape("scallop", seed)
    shell(s, (0, -0.04, 0.012), 0.15, 0.6, math.radians(24), ("#e58f86", "#f3b9a8", "#fde3d4"), 7)
    return s.mesh()


def sea_star(seed):
    s = Shape("seaStar", seed)
    c = ("#e9684f", "#8f6fc0", "#f0a04b")[seed % 3]
    s.use(hue(c, second="#f7b08c", grain=70, mottle=0.1, worn=0.3))
    for i in range(5):
        a = i * TAU / 5 + 0.3
        s.tube([(0, 0, 0.018), (0.05 * math.cos(a), 0.07 * math.sin(a), 0.020), (0.10 * math.cos(a + 0.1), 0.14 * math.sin(a + 0.1), 0.010)], [0.034, 0.026, 0.008], 8)
    return s.mesh()


def weed(seed):
    s = Shape("weed", seed)
    for i in range(16):
        s.use(hue(("#4f8a4a", "#6fa04f", "#3d7050")[i % 3], rough=0.5, worn=0))
        a, d = s.rnd.uniform(0, TAU), s.rnd.uniform(0.08, 0.21)
        s.tube([(0, 0, 0.015), (0.5 * d * math.cos(a), 0.7 * d * math.sin(a), 0.032), (d * math.cos(a + 0.4), 1.4 * d * math.sin(a + 0.4), 0.008)], [0.014, 0.017, 0.004], 5)
    return s.mesh()


def sea_rock():
    return hue(P.ROCK, second="#6f6f74", moss="#6f8f56", mottle=0.22, grain=14, bump=0.7, worn=0.3)


def reef(seed):
    s = Shape("reef", seed).use(sea_rock())
    s.ball((0, 0.05, 0.02), 1, (0.38, 0.24, 0.34), 4, 0.45)
    s.ball((0.28, -0.06, 0.0), 1, (0.17, 0.14, 0.17), 3, 0.4)
    s.ball((-0.31, -0.04, 0.0), 1, (0.14, 0.12, 0.13), 3, 0.4)
    for _ in range(16):
        a = s.rnd.uniform(math.pi * 1.05, math.pi * 1.95)
        s.use(hue("#efe9da", worn=0)).ball((0.36 * math.cos(a), 0.05 + 0.23 * math.sin(a), s.rnd.uniform(0.10, 0.2)), 0.012, (1, 1, 1), 1)
    return s.mesh()


def tide_pool(seed):
    """The Flats' own water lies in it (land.py); stones and stars round it."""
    s = Shape("tidePool", seed)
    for i in range(17):
        a = i * TAU / 17 + s.rnd.uniform(-0.12, 0.12)
        q = s.rnd.uniform(0.035, 0.085)
        s.use(sea_rock()).ball((0.55 * math.cos(a), 0.50 + 0.52 * math.sin(a), 0.0), q, (1.25, 1, 0.7), 2, 0.4)
    s.use(hue("#e9684f", second="#f7b08c", grain=70, worn=0.3))
    for i in range(5):
        a = i * TAU / 5
        s.tube([(-0.42, 0.14, 0.085), (-0.42 + 0.07 * math.cos(a), 0.14 + 0.08 * math.sin(a), 0.06)], [0.026, 0.007], 7)
    return s.mesh()


def ice():
    return hue(P.ICE, second=P.ICE_DEEP, rough=0.15, mottle=0.08, grain=6, bump=0.15, worn=0.75, glow=0.06)


def frost_pool(seed):
    """A pool frozen over: one sheet of ice, cracked, snow along its rim."""
    s = Shape("frostPool", seed)
    ring = [(0.57 * math.cos(a) * s.rnd.uniform(0.93, 1.06), 0.55 + 0.56 * math.sin(a) * s.rnd.uniform(0.93, 1.06), 0.02) for a in [i * TAU / 34 for i in range(34)]]
    s.use(ice()).sheet([ring + ring[:1], [(x * 0.95, 0.55 + (y - 0.55) * 0.95, 0.045) for x, y, _ in ring + ring[:1]], [(0, 0.55, 0.045)] * 35])
    s.use(hue("#f4fcff", worn=0, mottle=0.03))
    for x, y, _ in ring:
        s.ball((x, y, 0.03), s.rnd.uniform(0.035, 0.065), (1.3, 1, 0.55), 2, 0.2)
    for i in range(6):
        a = s.rnd.uniform(0, TAU)
        p = [(0.05 * math.cos(a), 0.5 + 0.05 * math.sin(a), 0.048)]
        for k in range(4):
            a += s.rnd.uniform(-0.6, 0.6)
            p.append((p[-1][0] + 0.10 * math.cos(a), p[-1][1] + 0.09 * math.sin(a), 0.048))
        s.tube([q for q in p if math.hypot(q[0] / 0.5, (q[1] - 0.55) / 0.5) < 1] or p[:2], 0.0045, 4)
    return s.mesh()


def ice_pile(seed):
    s = Shape("icePile", seed).use(ice())
    s.ball((0, 0.02, 0.14), 1, (0.30, 0.20, 0.22), 3, 0.16)
    for x, y, r, h, lean in ((-0.05, 0.10, 0.105, 0.96, -0.06), (0.14, 0.10, 0.085, 0.74, 0.18), (-0.22, 0.08, 0.085, 0.68, -0.24), (0.29, 0.05, 0.070, 0.50, 0.36),
                             (-0.36, 0.03, 0.065, 0.44, -0.42), (0.03, -0.12, 0.075, 0.40, 0.05), (0.38, -0.04, 0.05, 0.30, 0.5), (-0.27, -0.12, 0.055, 0.30, -0.3)):
        s.crystal((x, y, 0.0), r, h, (0.05, lean, s.rnd.random()))
    s.use(hue("#f4fcff", worn=0, mottle=0.03))
    for i in range(12):
        a = i * TAU / 12
        s.ball((0.40 * math.cos(a), 0.24 * math.sin(a), 0.0), s.rnd.uniform(0.05, 0.10), (1.3, 1, 0.5), 2, 0.2)
    return s.mesh()


def drum(s, z, h, r=0.165):
    """One stone of a column, fluted, its edges worn."""
    s.use(ruin(s.rnd.randrange(2)))
    rows = []
    for u in (0.0, 0.06, 0.94, 1.0):
        k = r * (0.965 if u in (0.0, 1.0) else 1)
        rows.append([((k - 0.012 * (i % 2)) * math.cos(i * TAU / 28), (k - 0.012 * (i % 2)) * math.sin(i * TAU / 28), z + h * u) for i in range(28)] )
    s.sheet([row + row[:1] for row in rows], smooth=False)
    return rows[-1]


def ruin_column(drums, seed):
    s = Shape("ruinColumn", seed)
    s.use(ruin(1)).box((0, 0, 0.03), (0.42, 0.42, 0.10), 0.02)
    z, h = 0.08, 0.315
    for i in range(drums):
        s.move((s.rnd.uniform(-0.012, 0.012), s.rnd.uniform(-0.012, 0.012), 0), (0, 0, s.rnd.random()))
        ring = drum(s, z, h - 0.008)
        z += h
    broken = [(x, y, zz + 0.075 * math.sin(i * 0.45 + seed) + s.rnd.uniform(-0.012, 0.012)) for i, (x, y, zz) in enumerate(ring)]
    s.sheet([ring + ring[:1], broken + broken[:1]], smooth=False)
    s.cap(broken)
    s.move()
    return s.mesh()


def seedling(seed):
    s = Shape("seedling", seed)
    s.use(hue("#d0694a", second="#b4543b", mottle=0.12, worn=0.45))
    s.lathe([(0.075, 0.0), (0.105, 0.14), (0.125, 0.145), (0.128, 0.19), (0.108, 0.192), (0.104, 0.165)], 22, close=False)
    s.use(hue("#5a3b28", grain=40, worn=0)).lathe([(0.105, 0.165), (0.0, 0.172)], 22, close=False)
    s.use(hue("#6fae4f", worn=0)).tube([(0, 0, 0.16), (0.008, 0, 0.27), (0, 0, 0.34)], 0.010, 6)
    for sx in (-1, 1):
        s.use(hue("#83c257", second="#a7d86f", worn=0))
        s.ball((sx * 0.066, 0, 0.375), 1, (0.070, 0.036, 0.024), 3)
        s.tube([(0, 0, 0.33), (sx * 0.03, 0, 0.36), (sx * 0.10, 0, 0.385)], 0.007, 5)
    return s.mesh()


def anchor(seed):
    """An old anchor on its side, half in the sand, its rope beside it."""
    s = Shape("anchor", seed).use(hue("#6b6468", second="#9a6448", rough=0.6, metal=0.3, mottle=0.2, worn=0.4))
    s.move((-0.10, -0.12, 0.045), (math.radians(-83), 0, -0.75))
    s.tube([(0, 0, -0.04), (0, 0, 0.62)], 0.034, 10)
    s.tube([(-0.17, 0, 0.50), (0.17, 0, 0.50)], 0.024, 8)
    s.tube([(0.31 * math.sin(a), 0, 0.27 - 0.31 * math.cos(a)) for a in [math.radians(d) for d in range(-72, 73, 12)]], [0.016] + [0.034] * 11 + [0.016], 9)
    for sx in (-1, 1):
        s.slab([(sx * 0.21, 0.13), (sx * 0.34, 0.24), (sx * 0.24, 0.23)][::sx], -0.03, 0.03)
    s.tube([(0.055 * math.cos(a), 0, 0.665 + 0.055 * math.sin(a)) for a in [k * TAU / 12 for k in range(13)]], 0.014, 7)
    s.move()
    s.use(rope_()).tube([(0.30 + 0.10 * math.cos(a) * (1 - a / 40), 0.02 + 0.13 * math.sin(a) * (1 - a / 40), 0.012 + a * 0.0012) for a in [k * 0.4 for k in range(40)]], 0.013, 6)
    return s.mesh()


def wreck(seed):
    """A small ship run aground: planks gone from her side, her mast broken
    off short, a rag of sail."""
    s = Shape("wreck", seed)
    s.move((0, 0, -0.03), (0.13, -0.05, 0.10))
    things.hull(s, 1.90, 0.62, 0.40, "#8fb0a6", "#8f6a4a", 6)
    s.use(hue("#2b1d1a", worn=0, mottle=0.05))
    for x, z, w, h in ((-0.50, 0.17, 0.16, 0.13), (-0.27, 0.22, 0.09, 0.09), (0.33, 0.16, 0.13, 0.08)):
        s.box((x, -0.235 - (z - 0.17) * 0.6, z), (w, 0.10, h), 0.01, (0.35, 0, 0))
    s.use(timber("#7f5c40"))
    for x, z, a in ((-0.50, 0.17, 0.5), (0.33, 0.16, -0.4)):
        s.box((x, -0.30, z), (0.24, 0.02, 0.045), 0.004, (0.3, a, 0))
    s.use(timber("#8a6446"))
    s.tube([(-0.12, 0, 0.02), (-0.16, 0, 0.90), (-0.17, 0, 1.12)], [0.050, 0.042, 0.036], 10)
    s.crystal((-0.17, 0, 1.10), 0.036, 0.15, (0.1, 0.15, 0))
    s.tube([(-0.54, -0.05, 0.80), (0.22, -0.05, 1.02)], [0.022, 0.018], 8)
    s.tube([(0.86, 0, 0.55), (1.18, 0, 0.78)], [0.030, 0.016], 8)
    s.use(hue("#efe2c4", second="#d6c39c", mottle=0.1, grain=40, worn=0, vary=0))
    top = [(-0.48 + 0.62 * u, -0.07, 0.810 + 0.18 * u) for u in [i / 10 for i in range(11)]]
    rag = (0.38, 0.33, 0.40, 0.27, 0.36, 0.21, 0.31, 0.16, 0.26, 0.12, 0.16)
    s.sheet([[(x + 0.01, y - 0.05 * math.sin(math.pi * v) - 0.02 * v, z - d * v) for (x, y, z), d in zip(top, rag)] for v in (1, 0.75, 0.5, 0.25, 0)])
    s.use(rope_())
    s.tube([(-0.17, 0, 1.06), (0.35, -0.02, 0.76), (0.92, 0, 0.60)], 0.0085, 5)
    s.tube([(-0.17, 0, 1.06), (-0.55, 0, 0.72), (-0.88, 0, 0.52)], 0.0085, 5)
    s.use(hue("#6f9a50", rough=0.6, worn=0))
    for i in range(14):
        x = s.rnd.uniform(-0.75, 0.65)
        s.tube([(x, -0.30, 0.30), (x + 0.01, -0.31, 0.22), (x - 0.01, -0.29, 0.30 - s.rnd.uniform(0.12, 0.22))], [0.010, 0.013, 0.004], 5)
    s.move()
    return s.mesh()


def palm(seed):
    """A leaning palm, its fronds feathered."""
    s = Shape("palm", seed)
    r = s.rnd
    lean, tall = r.uniform(0.12, 0.38), r.uniform(1.0, 1.3)
    s.use(hue("#b08a5e", second="#8a6843", strata=("#7c5c3b", 26), grain=30, bump=0.6, worn=0.2))
    top = (lean, 0, tall)
    s.tube([(lean * u ** 1.8, 0, tall * u - 0.06) for u in [i / 8 for i in range(9)]] + [top], [0.075 - 0.030 * i / 9 for i in range(10)], 10)
    greens = [hue(c, worn=0, mottle=0.12, vary=0.06) for c in ("#5fa350", "#7fb85a", "#478a4c")]
    for i in range(11):
        a = i * TAU / 11 + r.uniform(-0.15, 0.15)
        ca, sa, long, up = math.cos(a), math.sin(a), r.uniform(0.52, 0.66), r.uniform(0.35, 0.75)
        rib = [(top[0] + ca * long * u, top[1] + sa * long * u, top[2] + long * (up * u - 1.05 * u * u)) for u in [k / 12 for k in range(13)]]
        s.use(greens[i % 3]).tube(rib, [0.014 - 0.001 * k for k in range(13)], 5)
        for k in range(1, 13):
            x, y, z = rib[k]
            wide = 0.19 * math.sin(math.pi * min(1, 0.18 + k / 13 * 0.85))
            for side in (-1, 1):
                ox, oy = -sa * side, ca * side
                tip = (x + ox * wide + ca * 0.09, y + oy * wide + sa * 0.09, z - wide * 0.55)
                s.add([(x - ca * 0.020, y - sa * 0.020, z), (x + ca * 0.026, y + sa * 0.026, z), tip], [(0, 1, 2) if side > 0 else (1, 0, 2)])
    for i in range(4):
        a = i * TAU / 4
        s.use(hue("#7a5434", worn=0.2)).ball((top[0] + 0.055 * math.cos(a), 0.055 * math.sin(a), top[2] - 0.055), 0.042, n=2)
    return s.mesh()


def kinds(aground):
    """Each kind's builder; `aground`: the tide is out and the great wave's
    boats still lie on the roofs."""
    return {
        "house": partial(house, aground), "harborHouse": partial(harbor_house, aground), "boatHouse": partial(boat_house, aground), "bakery": partial(bakery, aground),
        "lampPost": lamp_post, "crate": lambda seed: things.crate(seed, "#b98a58"), "crabPot": crab_pot, "mooring": mooring,
        "reeds": partial(reeds, "reeds", 0.80, 0.98, 11), "reedBed": partial(reeds, "reedBed", 1.15, 0.86, 20),
        "lilyPan": lily_pan, "pearlClam": pearl_clam, "scallop": scallop, "seaStar": sea_star, "weed": weed, "reef": reef, "tidePool": tide_pool,
        "frostPool": frost_pool, "icePile": ice_pile, "ruinColumn": partial(ruin_column, 4), "ruinStump": partial(ruin_column, 2),
        "seedling": seedling, "anchor": anchor, "wreck": wreck, "rowboat": lambda seed: things.rowboat(seed, P.CORAL),
    }
