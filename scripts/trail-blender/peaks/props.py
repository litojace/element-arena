"""The Peaks' things, as their layout names them
(trail/paint/peaks/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

from kit import TAU, Shape, hue, timber
from nature import leafy, leaves
from nature import stone as rounded
from things import iron

from . import palette as P
from .houses import hearth_house, honey_house, rust_house, slate_house
from .land import stone

# How large each kind of brazier is against `brazier`.
BOWL = {"brazier": 1.0, "terraceBrazier": 1.15}


def red():
    return hue(P.RED, second="#d4693a", strata=(P.RED_LIT, 9), mottle=0.18, bump=0.6, worn=0.35, vary=0.03)


def hoodoo(wide, tall, seed):
    """A pillar of soft red rock, worn thin in bands, under its hard cap."""
    s = Shape("hoodoo", seed)
    r = s.rnd
    lean = r.uniform(-0.05, 0.05)
    prof, n = [], 30
    for i in range(n + 1):
        u = i / n
        waist = 0.66 + 0.34 * (2 * u - 1) ** 2 + 0.16 * math.sin(u * 15 + seed) * (0.4 + 0.6 * math.sin(u * math.pi)) + r.uniform(-0.03, 0.03)
        prof.append((wide * 0.36 * waist * (1.18 - 0.30 * u), tall * 0.84 * u - 0.06))
    s.move((0, 0, 0), (0, lean, 0))
    s.use(red()).lathe(prof, 22, wobble=0.09)
    s.use(hue("#efb184", second="#f8d2a4", mottle=0.16, bump=0.5, worn=0.4, vary=0.02))
    s.ball((0.02 * wide, 0, tall * 0.885), 1, (wide * 0.49, wide * 0.36, tall * 0.085), 3, 0.34)
    s.use(red())
    s.move()
    for i in range(7):
        a = i * TAU / 7 + r.random()
        s.ball((wide * 0.44 * math.cos(a), wide * 0.36 * math.sin(a), 0.01), r.uniform(0.05, 0.10), (1.2, 1, 0.8), 2, 0.4)
    return s.mesh()


def tuft(seed):
    """Dry grass."""
    s = Shape("tuft", seed)
    for i in range(24):
        a, out, h = s.rnd.uniform(0, TAU), s.rnd.uniform(0.04, 0.17), s.rnd.uniform(0.14, 0.27)
        s.use(hue(("#c9a24e", "#e2c06a", "#a88440")[i % 3], worn=0, vary=0.05))
        s.tube([(0.02 * math.cos(a), 0.02 * math.sin(a), -0.02), (out * 0.45 * math.cos(a), out * 0.45 * math.sin(a), h * 0.7), (out * math.cos(a), out * math.sin(a), h)], [0.010, 0.008, 0.001], 4)
    return s.mesh()


def saguaro(seed):
    """A tall cactus with its arms up."""
    s = Shape("saguaro", seed)
    green, pale = hue("#6d9a56", second="#86b264", mottle=0.14, worn=0.1, vary=0), hue("#b5cf86", worn=0, vary=0)
    def limb(points, r):
        s.use(green).tube(points, [r * 0.92] + [r] * (len(points) - 2) + [r * 0.55], 14)
        s.ball(points[-1], r * 0.62, n=2)
        for k in range(9):
            a = k * TAU / 9
            s.use(pale).tube([(x + r * 0.97 * math.cos(a), y + r * 0.97 * math.sin(a), z) for x, y, z in points[1:-1]] if points[0][0] == points[-1][0] else [(x, y - r * 0.96, z) for x, y, z in points[1:-1]], 0.006, 4)
    limb([(0, 0, -0.05), (0, 0, 0.1), (0, 0, 0.6), (0, 0, 1.15), (0, 0, 1.28)], 0.095)
    for sx, z, h in ((-1, 0.52, 0.40), (1, 0.66, 0.42)):
        limb([(0, -0.01, z), (sx * 0.13, -0.01, z + 0.005), (sx * 0.21, -0.01, z + 0.05), (sx * 0.24, -0.01, z + 0.15), (sx * 0.24, -0.01, z + h - 0.06), (sx * 0.24, -0.01, z + h)], 0.060)
    s.use(hue("#f6a0b4", worn=0, vary=0))
    for x, z in ((0, 1.33), (-0.24, 0.96), (0.24, 1.12)):
        for i in range(5):
            a = i * TAU / 5
            s.ball((x + 0.026 * math.cos(a), 0.026 * math.sin(a) - 0.01, z), 0.022, (1, 1, 0.7), 1)
    return s.mesh()


def scorch(seed):
    """Where an ember came down: burnt sand, still alight in its cracks."""
    s = Shape("scorch", seed)
    r = s.rnd
    s.use(hue("#4a3230", second="#6b4436", mottle=0.2, worn=0, vary=0)).ball((0, 0, 0), 1, (0.44, 0.27, 0.022), 3, 0.35)
    for i in range(26):
        a, d = r.uniform(0, TAU), math.sqrt(r.random())
        s.use(hue("#33242c", second="#54393a", worn=0.2, vary=0)).ball((0.34 * d * math.cos(a), 0.20 * d * math.sin(a), 0.025), r.uniform(0.022, 0.05), (1.3, 1, 0.7), 2, 0.4)
    for i in range(15):
        a, d = r.uniform(0, TAU), math.sqrt(r.random())
        s.use(hue(P.FLAME[i % 3], glow=1.0, worn=0, vary=0)).ball((0.30 * d * math.cos(a), 0.17 * d * math.sin(a) - 0.02, 0.038), r.uniform(0.010, 0.022), (1.4, 1, 0.7), 1)
    return s.mesh()


def wax(n=0):
    return hue((P.WAX, "#ead3a2")[n % 2], second=P.WAX_LIT, rough=0.45, mottle=0.08, worn=0.15, vary=0.02)


def candle(s, x, y, r, h):
    """A thick candle, burnt down on one side and run over."""
    s.use(wax(0)).lathe([(r * 1.10, -0.02), (r * 1.02, 0.04), (r, h * 0.5), (r * 1.02, h - 0.02), (r * 0.9, h), (r * 0.62, h - 0.018), (0.004, h - 0.022)], 20, (x, y, 0), wobble=0.03, close=False)
    for i in range(6):
        a, long = i * TAU / 6 + s.rnd.uniform(-0.3, 0.3), s.rnd.uniform(0.12, 0.45) * h
        px, py = x + r * 1.0 * math.cos(a), y + r * 1.0 * math.sin(a)
        s.use(wax(1)).tube([(px, py, h - 0.012), (px + 0.004 * math.cos(a), py + 0.004 * math.sin(a), h - long * 0.6), (px, py, h - long)], [r * 0.16, r * 0.17, r * 0.24], 7)
        s.ball((px, py, h - long), r * 0.24, n=1)
    s.use(hue("#3a2a2c", worn=0, vary=0)).tube([(x, y, h - 0.03), (x + 0.004, y, h + 0.03), (x + 0.012, y, h + 0.045)], 0.0065, 5)


def candles(seed):
    s = Shape("candles", seed)
    s.use(wax(0)).ball((0, 0, -0.005), 1, (0.23, 0.15, 0.035), 3, 0.2)
    k = 1 if seed % 2 else -1
    for x, y, r, h in ((0.02, 0.05, 0.062, 0.76), (-0.12, 0.02, 0.052, 0.52), (0.13, 0.0, 0.050, 0.42), (-0.045, -0.07, 0.045, 0.30), (0.075, -0.09, 0.040, 0.20)):
        candle(s, k * x, y, r, h * s.rnd.uniform(0.92, 1.04))
    return s.mesh()


def woodpile(seed):
    """Split logs stacked to dry, their ends to us."""
    s = Shape("woodpile", seed)
    r = 0.082
    for row, n in enumerate((5, 4, 3, 2)):
        for i in range(n):
            x, z = (i - (n - 1) / 2) * 2 * r * 1.02, r * 0.95 + row * r * 1.74
            q = r * s.rnd.uniform(0.92, 1.0)
            s.use(timber(P.WOOD, P.WOOD_DARK)).tube([(x, -0.24 + s.rnd.uniform(-0.03, 0.03), z), (x, 0.24, z)], q, 14)
            y = -0.27 - 0.004
            s.use(hue("#e0b57c", second="#c9955a", mottle=0.1, worn=0.1, vary=0)).tube([(x, y, z), (x, y + 0.02, z)], q * 0.86, 14)
            s.use(hue("#b57f48", worn=0, vary=0)).tube([(x, y - 0.004, z), (x, y + 0.01, z)], q * 0.46, 12)
            s.use(hue("#edc78e", worn=0, vary=0)).tube([(x, y - 0.007, z), (x, y + 0.01, z)], q * 0.34, 12)
    s.use(timber(P.WOOD_DARK))
    for sx in (-1, 1):
        s.tube([(sx * 0.47, 0, -0.05), (sx * 0.47, 0, 0.24)], 0.026, 8)
    return s.mesh()


def rocking_chair(seed):
    """Granny Maple's chair, a cushion on it and nobody in it. From the side."""
    s = Shape("rockingChair", seed)
    wood = timber("#b9764a", P.WOOD_DARK)
    s.use(wood)
    for y in (-0.19, 0.19):
        s.tube([(0.44 * math.sin(a), y, 0.80 - 0.78 * math.cos(a)) for a in [(-0.62 + 1.2 * i / 14) for i in range(15)]], 0.022, 8)
        s.tube([(-0.17, y, 0.05), (-0.19, y, 0.40)], 0.022, 8)
        s.tube([(0.19, y, 0.05), (0.21, y, 0.62)], 0.022, 8)
        s.tube([(-0.19, y, 0.38), (-0.24, y, 0.70), (-0.36, y, 1.06)], 0.022, 8)
        s.ball((-0.365, y, 1.075), 0.034, n=2)
        s.tube([(-0.25, y, 0.62), (0.0, y, 0.635), (0.25, y, 0.625)], 0.024, 8)
        s.tube([(-0.17, y, 0.20), (0.20, y, 0.20)], 0.014, 6)
    for i in range(6):
        s.box((-0.16 + i * 0.072, 0, 0.405), (0.062, 0.42, 0.028), 0.006)
    for u in (0.12, 0.38, 0.64, 0.90):
        x, z = -0.20 - 0.16 * u, 0.44 + 0.60 * u
        s.box((x, 0, z), (0.026, 0.38, 0.075), 0.006, (0, -0.24, 0))
    s.use(hue("#c9492f", second="#dd6a44", mottle=0.12, worn=0.1, vary=0)).ball((0.03, 0, 0.455), 1, (0.21, 0.19, 0.050), 3)
    s.use(hue("#f0c15a", second="#e39a3c", mottle=0.1, worn=0, vary=0)).sheet([[(-0.02 + 0.12 * v, -0.205 - 0.014 * math.sin(v * 9), z) for v in (0, 0.25, 0.5, 0.75, 1)] for z in (0.30, 0.46, 0.655)], both=True)
    return s.mesh()


def chestnut_tree(seed):
    """A round chestnut in its autumn."""
    s = Shape("chestnutTree", seed)
    r = s.rnd
    s.use(timber("#7d5538", "#4a2f22"))
    s.tube([(0, 0, -0.06), (0.015, 0, 0.25), (0, 0, 0.62)], [0.105, 0.070, 0.050], 11)
    for i in range(5):
        a = i * TAU / 5 + 0.4
        s.tube([(0.04 * math.cos(a), 0.04 * math.sin(a), 0.10), (0.13 * math.cos(a), 0.13 * math.sin(a), 0.01), (0.19 * math.cos(a), 0.19 * math.sin(a), -0.05)], [0.045, 0.030, 0.010], 6)
    leaf = leaves(P.CHESTNUT)
    for x, y, z, q in ((0, 0.05, 0.98, 0.36), (-0.30, 0, 0.82, 0.25), (0.31, 0.02, 0.84, 0.25), (-0.17, -0.10, 1.12, 0.24), (0.18, -0.08, 1.14, 0.23), (0.02, -0.20, 0.80, 0.25), (0.0, 0.0, 1.27, 0.19)):
        s.use(timber("#7d5538", "#4a2f22")).tube([(0, 0, 0.45), (x * 0.5, y * 0.5, (0.5 + z) / 2 - 0.02), (x, y, z)], [0.035, 0.022, 0.010], 6)
        leafy(s, (x, y, z), q, leaf, (1.0, 0.95, 0.88), int(2300 * q * q), (0.040, 0.066), -0.55)
    for i in range(9):
        a = i * 2.4
        s.use(hue("#c4cf5e", second="#9db04a", worn=0, vary=0)).ball((0.42 * math.cos(a) * r.uniform(0.5, 1), -0.24 - 0.06 * r.random(), 0.92 + 0.26 * math.sin(a)), 0.028, n=2, rough=0.5)
    return s.mesh()


def chestnut_rows(seed):
    """Pyranda's count: chestnuts laid out in rows on a cloth."""
    s = Shape("chestnutRows", seed)
    s.use(hue("#f0dcb4", second="#e4c890", mottle=0.08, worn=0, vary=0)).box((0, 0, 0.012), (1.06, 0.68, 0.016), 0.006)
    s.use(hue("#c9492f", worn=0, vary=0))
    for y in (-0.30, 0.30):
        s.box((0, y, 0.022), (1.06, 0.035, 0.004), 0.001)
    for j in range(4):
        for i in range(9 - (j == 0) * 4):
            x, y = -0.44 + i * 0.11, 0.20 - (3 - j) * 0.135
            s.use(hue("#8a4a26", second="#b06a36", rough=0.3, worn=0.2, vary=0)).ball((x, y, 0.056), 0.040, (1, 0.9, 0.92), 2)
            s.use(hue("#e6c08a", worn=0, vary=0)).ball((x, y - 0.012, 0.030), 0.031, (1, 0.9, 0.6), 1)
    return s.mesh()


def festival_pole(seed):
    """A bare festival pole, the hoop for its garlands still up."""
    s = Shape("festivalPole", seed)
    s.use(stone(1)).lathe([(0.12, -0.03), (0.11, 0.07), (0.07, 0.11)], 12, wobble=0.08)
    s.use(timber("#b87a4c", P.WOOD_DARK)).tube([(0, 0, 0.05), (0, 0, 1.62)], [0.032, 0.024], 10)
    s.use(hue("#dd6a34", worn=0.2, vary=0)).ball((0, 0, 1.65), 0.045, n=3)
    ring = [(0.20 * math.cos(a), 0.20 * math.sin(a), 1.36) for a in [i * TAU / 30 for i in range(31)]]
    s.tube(ring, 0.014, 7)
    s.use(hue("#8a6a4a", worn=0, vary=0))
    for i in range(4):
        a = i * TAU / 4 + 0.5
        s.tube([(0.20 * math.cos(a), 0.20 * math.sin(a), 1.36), (0, 0, 1.58)], 0.006, 4)
    return s.mesh()


def brazier(lit, seed):
    """A pier of stone, an iron bowl of coals on three feet."""
    s = Shape("brazier", seed)
    s.use(stone(2)).box((0, 0, 0.035), (0.58, 0.46, 0.11), 0.016)
    for j in range(4):
        n = 2 + j % 2
        for i in range(n):
            s.use(stone(s.rnd.randrange(2))).box(((i + 0.5) / n * 0.44 - 0.22, 0, 0.165 + j * 0.142), (0.44 / n - 0.010, 0.34, 0.134), 0.018)
    s.use(stone(2)).box((0, 0, 0.695), (0.54, 0.42, 0.075), 0.014)
    s.use(iron())
    for i in range(3):
        a = i * TAU / 3 - math.pi / 2 + 0.4
        s.tube([(0.15 * math.cos(a), 0.13 * math.sin(a), 0.72), (0.12 * math.cos(a), 0.10 * math.sin(a), 0.80), (0.17 * math.cos(a), 0.15 * math.sin(a), 0.92)], 0.018, 7)
    s.use(hue("#6a5a66", second="#8f7a7c", rough=0.5, metal=0.4, worn=0.5, vary=0)).lathe([(0.05, 0.82), (0.17, 0.84), (0.27, 0.92), (0.33, 1.03), (0.35, 1.03), (0.35, 1.06), (0.31, 1.06), (0.28, 1.00)], 34, close=False)
    for i in range(30):
        a, d = i * 2.4, 0.27 * math.sqrt((i + 0.5) / 30)
        hot = lit and i % 3 == 0
        s.use(hue("#ff7a2c", second="#ffc04a", glow=1.0, worn=0, vary=0) if hot else hue("#3e3040", second="#5a4650", worn=0.4, vary=0))
        s.ball((d * math.cos(a), d * math.sin(a), 1.06 + 0.10 * (1 - d / 0.27)), 0.058, (1, 1, 0.85), 2, 0.4)
    return s.mesh()


def obsidian(seed):
    """Black glass, broken out of the lava."""
    s = Shape("obsidian", seed)
    glass = [hue(c, second="#8a78b8", rough=0.12, mottle=0.14, worn=0.9, vary=0) for c in ("#3a3052", "#4a3d68", "#2f2746")]
    for i, (x, y, r, h, lean) in enumerate(((0, 0.03, 0.095, 0.52, 0.05), (-0.13, 0, 0.075, 0.36, -0.35), (0.14, 0.0, 0.08, 0.40, 0.33), (-0.05, -0.10, 0.06, 0.24, -0.15), (0.09, -0.11, 0.05, 0.19, 0.30), (-0.23, -0.02, 0.05, 0.18, -0.65), (0.24, -0.03, 0.05, 0.20, 0.62))):
        s.use(glass[i % 3]).crystal((x, y, -0.03), r, h, (0, lean, i), 5)
    s.use(hue(P.BASALT_DARK, worn=0.3, vary=0)).ball((0, 0, -0.01), 1, (0.30, 0.18, 0.05), 3, 0.4)
    return s.mesh()


def rock(name, material, seed):
    return rounded(name, seed, material(), 0.42, 0.24)


def dark_stone():
    return hue(P.BASALT, second=P.BASALT_LIT, mottle=0.2, bump=0.5, worn=0.45)


def kinds(lit):
    return {
        "rustHouse": rust_house, "slateHouse": slate_house, "honeyHouse": honey_house, "hearthHouse": hearth_house, "woodpile": woodpile, "candles": candles,
        "hoodoo": partial(hoodoo, 1.04, 2.2), "smallHoodoo": partial(hoodoo, 0.62, 1.31), "saguaro": saguaro, "scorch": scorch, "tuft": tuft,
        "redRock": partial(rock, "redRock", red), "basaltRock": partial(rock, "basaltRock", dark_stone), "rockingChair": rocking_chair, "obsidian": obsidian,
        "chestnutTree": chestnut_tree, "chestnutRows": chestnut_rows, "festivalPole": festival_pole, "brazier": partial(brazier, lit), "terraceBrazier": lambda seed: brazier(lit, seed + 4),
    }


# Where each kind's flames are: a place at size 1, and how strong.
HEARTH = {"hearthHouse": (((-0.04, -0.52, 0.26), 2.4),)}
FIRES = {"brazier": (((0, -0.42, 1.30), 9.0),), "terraceBrazier": (((0, -0.48, 1.45), 12.0),)}
