"""The Promenade's things, as its layout names them
(trail/paint/promenade/shapes.ts): each builder makes one kind at size 1."""
import math
from functools import partial

from kit import TAU, Shape, hue, timber
from marblework import arch, balustrade, column, pot
from nature import leafy, leaves
from waterside import palm

from . import palette as P
from .land import marble


def gilt():
    return hue(P.GOLD, second="#ffe09a", rough=0.32, metal=0.45, mottle=0.08, worn=0.4, vary=0)


def glow(col=P.GLOW, power=1.0):
    return hue(col, second="#fff4cc", rough=0.5, glow=power, mottle=0.04, worn=0, vary=0)


def pane(noon, col=P.GLASS, power=0.5):
    """Glass: cool by day, warm once there is a light behind it."""
    return hue(col, second="#f4fffb", rough=0.10, mottle=0.06, glow=0.08, worn=0, vary=0) if noon else glow("#ffc868", power)


def sunburst(s, x, y, z, r, whole=False):
    """A gilt sun in the picture's plane, half of it over a line or all."""
    s.use(gilt())
    span = TAU if whole else math.pi
    s.slab([(x + 0.42 * r * math.cos(a), z + 0.42 * r * math.sin(a)) for a in [span * i / 20 for i in range(20 if whole else 21)]], y - 0.022, y + 0.01)
    n = 16 if whole else 9
    for i in range(n):
        a = span * (i + (0 if whole else 0.0)) / (n if whole else n - 1)
        out = r * (1.0 if i % 2 == 0 else 0.76)
        c, k = math.cos(a), math.sin(a)
        s.slab([(x + 0.46 * r * c - 0.075 * r * k, z + 0.46 * r * k + 0.075 * r * c), (x + 0.46 * r * c + 0.075 * r * k, z + 0.46 * r * k - 0.075 * r * c), (x + out * c, z + out * k)], y - 0.016, y + 0.008)


# ---- green in pots
def potted_palm(seed):
    def tub(s):
        pot(s, 0, 0, 0.135, 0.20, marble)
        return 0.19
    return palm(seed, lean=(0.04, 0.10), tall=(0.78, 0.86), pot=tub)


def cypress(potted, seed):
    """A tall flame of green."""
    s = Shape("cypress", seed)
    z0 = 0.0
    if potted:
        pot(s, 0, 0, 0.12, 0.18, marble)
        z0 = 0.17
    s.use(timber("#8c6a48")).tube([(0, 0, z0 - 0.05), (0, 0, z0 + 0.2)], 0.025, 8)
    leaf, tall = leaves(P.CYPRESS), 1.16
    for i in range(15):
        u = i / 14
        r = 0.135 * math.sin(math.pi * min(1, 0.22 + 0.80 * u)) ** 0.8 + 0.018
        leafy(s, (s.rnd.uniform(-0.012, 0.012), 0, z0 + 0.10 + u * tall * 0.86), r, leaf, (1, 1, 1.15), int(1900 * r * r) + 14, (0.024, 0.042), -0.8)
    s.use(leaf[2]).lathe([(0.030, 0), (0.002, 0.12)], 8, (0, 0, z0 + 0.10 + tall * 0.86))
    return s.mesh()


def topiary(seed):
    """Three clipped balls on one stem."""
    s = Shape("topiary", seed)
    pot(s, 0, 0, 0.13, 0.19, marble)
    s.use(timber("#8c6a48")).tube([(0, 0, 0.12), (0, 0, 0.74)], 0.020, 8)
    leaf = leaves(P.HEDGE)
    for z, r in ((0.35, 0.155), (0.59, 0.120), (0.78, 0.086)):
        leafy(s, (0, 0, z), r, leaf, (1, 1, 0.95), int(7600 * r * r), (0.020, 0.034), -0.9)
    return s.mesh()


def planter(seed):
    """A stone box of flowers."""
    s = Shape("planter", seed)
    s.use(marble(0)).box((0, 0, 0.075), (0.50, 0.22, 0.15), 0.014)
    s.use(marble(1)).box((0, 0, 0.012), (0.54, 0.26, 0.035), 0.008)
    s.box((0, 0, 0.150), (0.55, 0.27, 0.030), 0.008)
    leaf = leaves(P.HEDGE)
    for i in range(6):
        leafy(s, (-0.20 + 0.08 * i, s.rnd.uniform(-0.03, 0.04), 0.175), 0.072, leaf, (1, 1, 0.8), 34, (0.026, 0.044))
    for i in range(19):
        x, y = s.rnd.uniform(-0.235, 0.235), s.rnd.uniform(-0.11, 0.08)
        z = 0.235 + 0.05 * s.rnd.random() - abs(x) * 0.12
        s.use(hue(P.PETALS[i % 4], worn=0, vary=0, mottle=0.05))
        for p in range(5):
            a = p * TAU / 5
            s.ball((x + 0.024 * math.cos(a), y - 0.012, z + 0.024 * math.sin(a)), 0.019, (1, 0.6, 1), 1)
        s.use(hue("#ffd04e", worn=0, vary=0)).ball((x, y - 0.026, z), 0.012, n=1)
    return s.mesh()


# ---- the street
def gilt_lamp(noon, seed):
    """A gilt post with a globe in its two arms."""
    s = Shape("giltLamp", seed)
    s.use(marble(0)).box((0, 0, 0.02), (0.23, 0.21, 0.07), 0.012)
    s.use(gilt())
    s.lathe([(0.085, 0.05), (0.085, 0.09), (0.045, 0.15), (0.034, 0.22), (0.046, 0.25), (0.026, 0.29), (0.022, 0.72), (0.034, 0.74), (0.022, 0.77), (0.020, 1.10), (0.048, 1.14), (0.030, 1.18)], 20)
    for sx in (-1, 1):
        s.tube([(0, 0, 1.08), (sx * 0.08, 0, 1.07), (sx * 0.145, 0, 1.13), (sx * 0.135, 0, 1.21), (sx * 0.10, 0, 1.22)], [0.016, 0.016, 0.015, 0.012, 0.010], 8)
        s.ball((sx * 0.10, 0, 1.225), 0.020, n=2)
    s.lathe([(0.055, 1.18), (0.082, 1.215), (0.070, 1.225)], 20, close=False)
    s.use(glow("#fff0c0" if noon else P.GLOW, 1.6)).ball((0, 0, 1.335), 0.128, (1, 1, 1.04), 3)
    s.use(gilt()).lathe([(0.052, 1.45), (0.030, 1.475), (0.018, 1.50), (0.026, 1.52), (0.003, 1.56)], 14)
    return s.mesh()


def sun_stall(seed):
    """The stall of free sunglasses: counter, rack, striped awning, a sun."""
    s = Shape("sunStall", seed)
    wood = timber(P.WOOD, P.WOOD_DARK)
    w, d = 0.92, 0.42
    s.use(wood)
    for i in range(9):
        s.box((-w / 2 + (i + 0.5) * w / 9, -d / 2, 0.20), (w / 9 - 0.008, 0.035, 0.40), 0.006)
    s.box((0, 0, 0.19), (w - 0.02, d - 0.04, 0.38), 0.006)
    s.use(timber("#c0925e", P.WOOD_DARK)).box((0, -0.01, 0.42), (w + 0.07, d + 0.10, 0.045), 0.010)
    s.use(wood)
    for x in (-w / 2 + 0.02, w / 2 - 0.02):
        for y in (-d / 2, d / 2):
            s.box((x, y, 0.62), (0.042, 0.042, 1.02), 0.006)
    s.use(hue("#8fb7c0", second="#a9cdd2", mottle=0.08, worn=0.1)).box((0, d / 2 - 0.03, 0.72), (w - 0.06, 0.03, 0.56), 0.004)
    for j in range(3):
        for i in range(4):
            x, z = -0.31 + i * 0.205 + 0.02 * (j % 2), 0.58 + j * 0.155
            s.use(hue((P.PEACH, "#5a4a70", P.BUTTER, "#4a7a9c")[(i + j) % 4], rough=0.15, worn=0, vary=0))
            for sx in (-1, 1):
                s.ball((x + sx * 0.034, d / 2 - 0.06, z), 0.030, (1.05, 0.35, 0.86), 2)
            s.box((x, d / 2 - 0.06, z + 0.008), (0.03, 0.012, 0.010), 0.002)
    # a basket on the counter
    s.use(hue("#c99a5e", second="#9a6e3e", grain=40, bump=0.6)).lathe([(0.075, 0.44), (0.105, 0.535), (0.096, 0.535), (0.07, 0.46)], 18, (0.27, -0.10, 0), close=False)
    for i in range(6):
        s.use(hue((P.PEACH, "#5a4a70", P.BUTTER)[i % 3], rough=0.15, worn=0, vary=0)).ball((0.27 + 0.055 * math.cos(i), -0.10 + 0.05 * math.sin(i), 0.545), 0.030, (1.2, 0.8, 0.7), 2)
    # the awning
    n = 9
    for i in range(n):
        x0, x1 = -0.56 + i * 1.12 / n, -0.56 + (i + 1) * 1.12 / n
        s.use(hue(P.PEACH if i % 2 == 0 else "#fff6e6", mottle=0.06, worn=0.1, vary=0))
        prof = [(0.26, 1.30), (0.0, 1.26), (-0.20, 1.17), (-0.36, 1.03)]
        s.sheet([[(x, y, z) for x in (x0, x1)] for y, z in prof[::-1]])
        s.sheet([[(x, y, z - 0.012) for x in (x0, x1)] for y, z in prof])
        s.slab([(x0, 1.03), (x1, 1.03), (x1, 0.965)] + [((x0 + x1) / 2 + (x1 - x0) / 2 * math.cos(a), 0.965 + 0.045 * -math.sin(a)) for a in [math.pi * k / 6 for k in range(1, 6)]] + [(x0, 0.965)], -0.372, -0.356)
    sunburst(s, 0, 0.0, 1.27, 0.115)
    return s.mesh()


def glasshouse(noon, name, curtain, seed):
    """A glass house, all its curtains drawn, half a sun in its gable. It
    stands a little turned, so we see one side."""
    s = Shape(name, seed)
    s.move((0, 0.46, 0), (0, 0, 0.42))
    w, d, h, up = 1.26, 1.10, 0.62, 0.34
    s.use(marble(0)).box((0, 0, 0.04), (w + 0.09, d + 0.09, 0.13), 0.014)
    frame = hue("#fff8ea", second="#efe0c4", mottle=0.06, worn=0.2, vary=0)
    cloth = hue(curtain, second="#fff1e4" if noon else "#ffdf9a", mottle=0.08, worn=0, vary=0, **({} if noon else {"glow": 0.42}))
    # the drawn curtains, in folds
    def folds(a, b, n):
        line = []
        for i in range(n * 6 + 1):
            u = i / (n * 6)
            wave = 0.016 * math.sin(u * n * TAU)
            nx, ny = (b[1] - a[1]), -(b[0] - a[0])
            q = math.hypot(nx, ny)
            line.append((a[0] + (b[0] - a[0]) * u + wave * nx / q, a[1] + (b[1] - a[1]) * u + wave * ny / q))
        s.use(cloth).sheet([[(x, y, z) for x, y in line] for z in (0.10, h * 0.80)])
    x0, y0 = w / 2 - 0.02, d / 2 - 0.02
    folds((-x0, -y0), (x0, -y0), 11)
    folds((-x0, y0), (-x0, -y0), 9)
    folds((x0, -y0), (x0, y0), 9)
    s.use(pane(noon, power=0.45))
    s.sheet([[(x, y, z) for x, y in ((-x0, y0), (-x0, -y0), (x0, -y0), (x0, y0))] for z in (h * 0.80, h)], smooth=False)
    # posts and rails
    s.use(frame)
    for i in range(7):
        x = -w / 2 + i * w / 6
        s.box((x, -d / 2, h / 2 + 0.05), (0.030, 0.030, h - 0.08), 0.005)
    for i in range(1, 6):
        for sx in (-1, 1):
            s.box((sx * w / 2, -d / 2 + i * d / 5, h / 2 + 0.05), (0.030, 0.030, h - 0.08), 0.005)
    for z in (0.10, h * 0.80, h):
        s.box((0, -d / 2 - 0.004, z), (w + 0.04, 0.036, 0.030), 0.006)
        for sx in (-1, 1):
            s.box((sx * (w / 2 + 0.004), 0, z), (0.036, d + 0.04, 0.030), 0.006)
    # the glass roof, gable toward us
    over = 0.06
    top = h + 0.012 + up
    s.use(pane(noon, "#dcefe9", 0.38))
    s.slab([(-w / 2, h + 0.015), (w / 2, h + 0.015), (0, top)], -d / 2 + 0.01, d / 2)
    for sx in (-1, 1):
        s.sheet([[(sx * (w / 2 + over), y, h + 0.02 - over * 0.5), (0, y, top + 0.025)] for y in ((-d / 2 - over, d / 2 + over)[::-sx])], smooth=False)
    s.use(frame)
    for sx in (-1, 1):
        for i in range(6):
            y = -d / 2 - over + i * (d + 2 * over) / 5
            s.tube([(sx * (w / 2 + over), y, h + 0.024 - over * 0.5), (0, y, top + 0.03)], 0.019 if i in (0, 5) else 0.011, 6)
        s.tube([(sx * (w / 2 + over), -d / 2 - over, h + 0.02 - over * 0.5), (sx * (w / 2 + over), d / 2 + over, h + 0.02 - over * 0.5)], 0.018, 6)
    s.tube([(0, -d / 2 - over - 0.01, top + 0.034), (0, d / 2 + over, top + 0.034)], 0.022, 8)
    # half a sun, its rays the gable's glazing bars
    f = -d / 2 - 0.004
    for i in range(1, 8):
        a = math.pi * i / 8
        reach = min(up / max(math.sin(a), 1e-3), 9)
        q = 1 / (math.sin(a) / up + abs(math.cos(a)) / (w / 2))
        s.tube([(0.16 * math.cos(a), f, h + 0.02 + 0.16 * math.sin(a)), (q * math.cos(a) * 0.96, f, h + 0.02 + q * math.sin(a) * 0.96)], 0.008, 5)
    s.use(hue(P.BUTTER, second="#ffe49a", glow=0.15 if noon else 0.8, worn=0, vary=0)).slab([(0.16 * math.cos(a), h + 0.02 + 0.16 * math.sin(a)) for a in [math.pi * i / 16 for i in range(17)]], f - 0.018, f + 0.01)
    s.use(gilt()).ball((0, f - 0.02, top + 0.06), 0.028, n=2)
    s.move()
    return s.mesh()


def mirror(seed):
    """An oval mirror in a gilt frame on a turned foot."""
    s = Shape("mirror", seed)
    s.use(marble(0)).box((0, 0, 0.02), (0.28, 0.22, 0.07), 0.012)
    s.use(gilt()).lathe([(0.08, 0.05), (0.075, 0.08), (0.030, 0.13), (0.026, 0.20), (0.045, 0.23), (0.024, 0.27), (0.022, 0.36)], 18)
    c, a, b = 0.665, 0.165, 0.305
    oval = lambda k, n=48: [(a * k * math.cos(t), c + b * k * math.sin(t)) for t in [i * TAU / n for i in range(n)]]
    s.slab(oval(1.05), 0.0, 0.035)
    s.use(hue("#c4e2ea", second="#f6fffb", rough=0.06, metal=0.25, mottle=0.12, worn=0, vary=0)).slab(oval(0.95), -0.012, 0.01)
    s.use(hue("#ffffff", worn=0, vary=0, glow=0.15))
    for dx, w in ((-0.055, 0.022), (-0.005, 0.010)):
        s.slab([(dx - 0.045 - w, c - 0.13), (dx - 0.045 + w, c - 0.13), (dx + 0.055 + w, c + 0.17), (dx + 0.055 - w, c + 0.17)], -0.0145, -0.012)
    ring = oval(1.02) + oval(1.02)[:1]
    s.use(gilt()).tube([(x, -0.004, z) for x, z in ring], 0.024, 9)
    for i in range(16):
        t = i * TAU / 16
        s.ball((a * 1.10 * math.cos(t), -0.010, c + b * 1.06 * math.sin(t)), 0.016, n=1)
    sunburst(s, 0, 0.0, c + b * 1.06, 0.085)
    return s.mesh()


def photo_spot(seed):
    """A gilt frame to stand in, on a low dais."""
    s = Shape("photoSpot", seed)
    s.use(marble(1)).box((0, 0.02, 0.005), (1.10, 0.40, 0.07), 0.014)
    s.use(marble(0)).box((0, 0.02, 0.055), (1.00, 0.32, 0.05), 0.012)
    s.use(gilt())
    for sx in (-1, 1):
        s.box((sx * 0.445, 0.02, 0.36), (0.065, 0.065, 0.60), 0.012)
        s.box((sx * 0.445, 0.02, 0.11), (0.095, 0.095, 0.05), 0.010)
        s.box((sx * 0.445, -0.018, 0.36), (0.026, 0.014, 0.50), 0.004)
        leafy(s, (sx * 0.445, -0.01, 0.665), 0.055, leaves(P.HEDGE), (1.2, 0.8, 0.9), 26, (0.026, 0.040), -0.8)
        for i in range(5):
            s.use(hue(P.PETALS[i % 4], worn=0, vary=0)).ball((sx * 0.445 + 0.05 * math.cos(i * 1.3), -0.06, 0.665 + 0.035 * math.sin(i * 1.3)), 0.024, n=2)
        s.use(gilt())
    s.box((0, 0.02, 0.665), (0.98, 0.072, 0.065), 0.012)
    s.box((0, 0.02, 0.118), (0.86, 0.050, 0.040), 0.008)
    sunburst(s, 0, 0.0, 0.695, 0.095)
    return s.mesh()


def fountain(seed):
    """Two bowls over a round basin, water falling from each."""
    s = Shape("fountain", seed)
    s.use(marble(1)).lathe([(0.52, -0.03), (0.52, 0.03), (0.47, 0.045)], 48)
    s.use(marble(0)).lathe([(0.44, 0.03), (0.47, 0.10), (0.51, 0.135), (0.51, 0.165), (0.455, 0.165), (0.44, 0.12)], 48, close=False)
    water = hue("#8fdbe2", second="#c9f4f2", rough=0.06, mottle=0.14, worn=0, vary=0)
    falling = hue("#d8f8f8", second="#9fe0e8", rough=0.15, mottle=0.10, glow=0.06, worn=0, vary=0)
    s.use(water).lathe([(0.45, 0.135), (0.01, 0.137)], 40, close=False)
    s.use(marble(0)).lathe([(0.085, 0.10), (0.10, 0.15), (0.050, 0.21), (0.045, 0.30), (0.075, 0.35), (0.22, 0.395), (0.265, 0.425), (0.265, 0.445), (0.22, 0.435)], 34, close=False)
    s.lathe([(0.035, 0.42), (0.030, 0.55), (0.055, 0.585), (0.13, 0.615), (0.155, 0.635), (0.155, 0.65), (0.12, 0.645)], 28, close=False)
    s.use(water).lathe([(0.235, 0.434), (0.01, 0.436)], 30, close=False).lathe([(0.13, 0.643), (0.01, 0.645)], 24, close=False)
    s.use(falling)
    for r, z, drop, n in ((0.272, 0.438, 0.29, 15), (0.160, 0.645, 0.20, 10)):
        for i in range(n):
            a = i * TAU / n + 0.1
            s.tube([(k * math.cos(a), k * math.sin(a), h) for k, h in ((r - 0.02, z + 0.008), (r + 0.015, z), (r + 0.035, z - drop * 0.35), (r + 0.045, z - drop))], [0.007, 0.013, 0.012, 0.009], 6)
    for i in range(8):
        a = i * TAU / 8
        s.tube([(0, 0, 0.64), (0.03 * math.cos(a), 0.03 * math.sin(a), 0.80), (0.07 * math.cos(a), 0.07 * math.sin(a), 0.78), (0.095 * math.cos(a), 0.095 * math.sin(a), 0.65)], [0.012, 0.012, 0.010, 0.007], 6)
    s.use(hue("#ffffff", worn=0, vary=0))
    for i in range(26):
        a, k = i * 2.4, 0.30 + 0.05 * math.sin(i * 1.7)
        s.ball((k * math.cos(a), k * math.sin(a), 0.139), 0.020, (1.4, 1.4, 0.4), 1)
    return s.mesh()


def lancers_court(seed):
    """A small court of checked marble behind a rail, a lance with its
    pennant at each corner."""
    s = Shape("lancersCourt", seed)
    s.use(marble(1)).box((0, 0.33, 0.02), (1.06, 0.80, 0.10), 0.014)
    n, m = 8, 5
    for i in range(n):
        for j in range(m):
            s.use(hue(P.ROSE if (i + j) % 2 else P.MARBLE_LIT, mottle=0.08, worn=0.2, vary=0)).box((-0.44 + (i + 0.5) * 0.88 / n, 0.04 + (j + 0.5) * 0.60 / m, 0.075), (0.88 / n - 0.006, 0.60 / m - 0.006, 0.024), 0.004)
    s.move((0, 0, 0), (0, 0, 0), (1, 1, 0.62))
    balustrade(s, -0.46, 0.46, -0.03, 0.10, marble)
    balustrade(s, -0.46, 0.46, 0.68, 0.10, marble)
    s.move()
    for sx, col in ((-1, "#e4e9f6"), (1, P.PEACH)):
        s.use(marble(0)).box((sx * 0.49, -0.03, 0.15), (0.095, 0.095, 0.30), 0.012)
        s.box((sx * 0.49, 0.68, 0.15), (0.095, 0.095, 0.30), 0.012)
        s.use(gilt()).tube([(sx * 0.49, -0.03, 0.28), (sx * 0.49, -0.03, 0.90)], 0.016, 8)
        s.lathe([(0.030, 0.90), (0.034, 0.915), (0.004, 1.02)], 8, (sx * 0.49, -0.03, 0))
        s.use(hue(col, mottle=0.08, worn=0.1, vary=0)).sheet([[(sx * 0.49 - u * 0.21, -0.03 - 0.022 * math.sin(u * 5), z0 + (0.815 - z0) * u * 0.9) for u in [k / 8 for k in range(9)]] for z0 in (0.75, 0.88)], both=True)
    return s.mesh()


def colonnade(seed):
    """Five fluted columns and what they carry."""
    s = Shape("colonnade", seed)
    s.use(marble(1)).box((0, 0, 0.0), (2.14, 0.40, 0.07), 0.014)
    for i in range(5):
        column(s, -0.88 + 0.44 * i, 0, 0.03, 0.088, 1.17, marble)
    s.use(marble(0)).box((0, 0, 1.25), (2.08, 0.27, 0.12), 0.012)
    s.use(gilt()).box((0, 0, 1.322), (2.10, 0.29, 0.022), 0.005)
    s.use(marble(1))
    for i in range(30):
        s.box((-1.015 + i * 0.07, -0.150, 1.350), (0.034, 0.05, 0.034), 0.004)
    s.use(marble(0)).box((0, 0, 1.40), (2.16, 0.36, 0.07), 0.014)
    return s.mesh()


def crystal_bird(seed, foot=True):
    """A hummingbird cut from crystal, wings up, on a marble block."""
    s = Shape("crystalBird", seed)
    if foot:
        s.use(marble(1)).box((0, 0, 0.03), (0.42, 0.34, 0.10), 0.014)
        s.use(marble(0)).box((0, 0, 0.21), (0.34, 0.27, 0.28), 0.014)
        s.box((0, 0, 0.365), (0.40, 0.32, 0.045), 0.010)
    bird(s, (0, 0, 0.38), 1.0)
    return s.mesh()


def bird(s, at, k):
    x0, y0, z0 = at
    p = lambda x, y, z: (x0 + x * k, y0 + y * k, z0 + z * k)
    ice = [hue(c, second=d, rough=0.08, mottle=0.12, glow=0.10, worn=0.6, vary=0) for c, d in ((P.CRYSTAL, "#ffffff"), ("#b9ccff", "#e6d8ff"), ("#d8f0ff", "#c6b8ff"))]
    def facets(rings):
        """Rings of six, one after another along the body."""
        v = [[p(c[0] + r * math.cos(a) * 0.45, r * math.sin(a), c[1] + r * math.cos(a)) for a in [i * TAU / 6 for i in range(6)]] for c, r in rings]
        for j in range(len(v) - 1):
            for i in range(6):
                s.use(ice[(i + j) % 3]).add([v[j][i], v[j][(i + 1) % 6], v[j + 1][(i + 1) % 6], v[j + 1][i]], [(0, 1, 2), (0, 2, 3)])
    facets([((-0.20, 0.00), 0.004), ((-0.10, 0.09), 0.050), ((0.00, 0.20), 0.095), ((0.06, 0.32), 0.080), ((0.10, 0.41), 0.060), ((0.155, 0.46), 0.045), ((0.19, 0.45), 0.020), ((0.32, 0.40), 0.003)])
    for side, lean in ((-1, 0.0), (1, 0.12)):
        root = p(0.0, 0.06 * side, 0.30)
        tips = [p(-0.06 + lean, 0.16 * side, 0.74), p(-0.16 + lean, 0.15 * side, 0.68), p(-0.23 + lean, 0.13 * side, 0.57), p(-0.23 + lean, 0.10 * side, 0.44), p(-0.12 + lean * 0.5, 0.07 * side, 0.26)]
        for i, (a, b) in enumerate(zip(tips, tips[1:])):
            s.use(ice[i % 3]).add([root, a, b], [(0, 1, 2), (0, 2, 1)])
    for dz in (0.0, 0.05):
        s.use(ice[1]).add([p(-0.10, 0, 0.09), p(-0.27, 0.02, -0.02 + dz), p(-0.24, -0.02, 0.06 + dz)], [(0, 1, 2), (0, 2, 1)])


def basket(seed):
    """Everybody's sunglasses, left by the arch once the Glare was gone."""
    s = Shape("basket", seed)
    s.use(hue("#c99a5e", second="#93683a", grain=36, bump=0.7, worn=0.3)).lathe([(0.15, 0.0), (0.205, 0.20), (0.185, 0.20), (0.15, 0.10)], 26, close=False)
    for z in (0.05, 0.11, 0.17, 0.205):
        s.lathe([(0.152 + 0.27 * z, z - 0.016), (0.172 + 0.27 * z, z), (0.152 + 0.27 * z, z + 0.016)], 26, close=False)
    for i in range(20):
        a, d = i * 2.4, 0.15 * math.sqrt((i + 0.5) / 20)
        x, y, z = d * math.cos(a), d * math.sin(a), 0.25 - d * 0.35
        s.use(hue((P.PEACH, "#5a4a70", P.BUTTER, "#4a7a9c", P.LILAC)[i % 5], rough=0.15, worn=0, vary=0))
        for sx in (-1, 1):
            s.ball((x + sx * 0.030, y - 0.02, z), 0.028, (1.05, 0.5, 0.9), 2)
    return s.mesh()


def kinds(noon):
    glass = lambda name, col: partial(glasshouse, noon, name, col)
    return {
        "palm": potted_palm, "cypress": partial(cypress, True), "topiary": topiary, "planter": planter, "giltLamp": partial(gilt_lamp, noon), "sunStall": sun_stall,
        "peachGlasshouse": glass("peachGlasshouse", P.PEACH), "butterGlasshouse": glass("butterGlasshouse", P.BUTTER), "lilacGlasshouse": glass("lilacGlasshouse", P.LILAC),
        "mirror": mirror, "photoSpot": photo_spot, "fountain": fountain, "lancersCourt": lancers_court, "colonnade": colonnade, "crystalBird": crystal_bird,
    }


# Where each kind's flames are once it is evening: a place at size 1, and how strong.
HOUSE_GLOW = (((-0.15, -0.65, 0.22), 2.6), ((0.35, -0.50, 0.22), 1.8))
LAMPS = {"giltLamp": (((0, -0.22, 1.22), 6.0),), "peachGlasshouse": HOUSE_GLOW, "butterGlasshouse": HOUSE_GLOW, "lilacGlasshouse": HOUSE_GLOW}
