"""The Sun Atrium: a domed hall of marble with a wing on each side, its doors
ajar on the light its Keeper hoards."""
import math

from kit import TAU, Shape, hue, timber
from marblework import arch, column

from . import palette as P
from .land import marble
from .props import bird, gilt, glow, pane, sunburst

HALF, DEEP, HIGH = 1.45, 1.50, 1.52    # the hall: half its width, its depth, its wall's top
WING, WING_HIGH = 1.08, 1.22
STAINED = ("#f59ab4", "#ffd36a", "#9fdcc0", "#9cc3f4", "#c8a4f0")


def wall():
    return hue(P.MARBLE, second=P.MARBLE_LIT, blocks=(0.42, 0.19, P.VEIN, 0), mottle=0.09, worn=0.3, vary=0)


def stained(s, noon, x, y, z, half, tall):
    """A round-headed window of many colours."""
    s.use(gilt()).slab(arch(x, z, half + 0.024, tall + 0.024), y - 0.020, y + 0.05)
    rows, cols = round(tall / 0.105), 2
    for j in range(rows):
        for i in range(cols):
            w, h = 2 * half / cols, tall / rows
            top = z + (j + 1) * h
            cx = x - half + (i + 0.5) * w
            if top > z + tall - half * 0.35:
                h *= 0.55
            s.use(tinted_glass(noon, (i * 2 + j * 3) % 5)).box((cx, y - 0.026, z + j * tall / rows + h / 2), (w - 0.014, 0.012, h - 0.012), 0.002)


def tinted_glass(noon, i):
    return hue(STAINED[i], second="#fff6e0", rough=0.12, mottle=0.08, glow=0.10 if noon else 0.55, worn=0, vary=0)


def fanlight(s, noon, y, z, r):
    """Half a rose window over the doors."""
    s.use(gilt()).slab([(1.08 * r * math.cos(a), z + 1.08 * r * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]], y - 0.030, y + 0.04)
    n = 9
    for ring, (r0, r1) in enumerate(((0.36, 0.66), (0.70, 0.99))):
        for i in range(n):
            a0, a1 = math.pi * (i + 0.07) / n, math.pi * (i + 0.93) / n
            s.use(tinted_glass(noon, (i + ring * 2) % 5)).slab([(k * r * math.cos(a), z + k * r * math.sin(a) + 0.008) for k, a in ((r0, a0), (r1, a0), (r1, (a0 + a1) / 2), (r1, a1), (r0, a1))], y - 0.034, y - 0.02)
    s.use(glow("#ffe9a8", 0.6)).slab([(0.31 * r * math.cos(a), z + 0.31 * r * math.sin(a) + 0.008) for a in [math.pi * i / 14 for i in range(15)]], y - 0.036, y - 0.02)


def doors(s, y, z, noon):
    half, tall = 0.31, 0.60
    s.use(marble(1)).box((0, y - 0.01, z + tall / 2 + 0.04), (2 * half + 0.20, 0.09, tall + 0.12), 0.012)
    s.use(hue("#fff6d0" if noon else "#ffdf98", glow=1.6 if noon else 0.9, worn=0, vary=0)).box((0, y - 0.056, z + tall / 2), (2 * half, 0.012, tall), 0.002)
    for sx in (-1, 1):  # each leaf swung a little toward us
        s.move((sx * half, y - 0.065, z), (0, 0, sx * 0.62))
        s.use(timber(P.WOOD, P.WOOD_DARK)).box((-sx * 0.135, 0, tall / 2), (0.27, 0.035, tall), 0.008)
        s.use(gilt())
        for j in range(3):
            s.box((-sx * 0.135, -0.021, tall * (0.19 + 0.31 * j)), (0.17, 0.012, tall * 0.22), 0.006)
            s.ball((-sx * 0.135, -0.030, tall * (0.19 + 0.31 * j)), 0.022, (1, 0.6, 1), 2)
        s.move()


def dome(s, noon, x, y, z, r, h):
    s.use(marble(1)).lathe([(r + 0.05, -0.12), (r + 0.05, 0.02), (r + 0.01, 0.04)], 56, (x, y, z), close=False)
    p = lambda t, k=1.0: (r * k * math.cos(t), 0.03 + h * k * math.sin(t))
    s.use(pane(noon, "#c4e6ea", 0.42) if noon else hue("#8f9cf0", second="#c9b8ff", rough=0.12, glow=0.22, mottle=0.1, worn=0, vary=0)).lathe([p(i * math.pi / 2 / 14 * 0.99) for i in range(15)], 56, (x, y, z))
    s.use(gilt())
    for i in range(16):
        a = i * TAU / 16 + 0.1
        s.tube([(x + p(t, 1.004)[0] * math.cos(a), y + p(t, 1.004)[0] * math.sin(a), z + p(t, 1.004)[1]) for t in [m * 1.52 / 9 for m in range(10)]], 0.013, 6)
    for t in (0.42, 0.88):
        q = p(t, 1.004)
        s.tube([(x + q[0] * math.cos(a), y + q[0] * math.sin(a), z + q[1]) for a in [i * TAU / 48 for i in range(49)]], 0.012, 6)
    s.lathe([(0.10, h + 0.01), (0.10, h + 0.05), (0.04, h + 0.07), (0.03, h + 0.09)], 18, (x, y, z))
    s.ball((x, y, z + h + 0.145), 0.062, n=3)


def wing(s, side, noon):
    x0 = side * (HALF + WING / 2 - 0.02)
    y = 0.16
    s.use(marble(1)).box((x0, y + 0.42, 0.10), (WING + 0.10, 0.96, 0.24), 0.016)
    s.use(wall()).box((x0, y + 0.42, WING_HIGH / 2 + 0.05), (WING, 0.86, WING_HIGH - 0.10), 0.008)
    s.use(marble(0)).box((x0, y + 0.42, WING_HIGH), (WING + 0.12, 0.98, 0.08), 0.014)
    s.use(gilt()).box((x0, y - 0.045, WING_HIGH - 0.055), (WING + 0.04, 0.05, 0.022), 0.005)
    s.use(marble(1)).box((x0, y + 0.42, WING_HIGH + 0.08), (WING + 0.02, 0.88, 0.09), 0.012)
    s.use(gilt()).ball((x0 + side * WING * 0.46, y, WING_HIGH + 0.17), 0.050, n=3)
    f = y - 0.012
    for dx in (-0.36, 0.36):
        stained(s, noon, x0 + dx, f, 0.34, 0.105, 0.62)
    s.use(marble(1)).slab(arch(x0, 0.30, 0.185, 0.74), f - 0.030, f + 0.05)
    s.use(hue("#a58f74", second="#8e785f", worn=0, vary=0)).slab(arch(x0, 0.33, 0.150, 0.67), f - 0.036, f + 0.04)
    s.use(marble(0)).box((x0, f - 0.06, 0.345), (0.24, 0.12, 0.07), 0.010)
    bird(s, (x0 - 0.02, f - 0.07, 0.38), 0.62)


def atrium(noon):
    s = Shape("sunAtrium")
    # the base and the wide low steps
    s.use(marble(1)).box((0, DEEP / 2, 0.06), (2 * HALF + 0.24, DEEP + 0.24, 0.16), 0.016)
    s.use(marble(0)).box((0, DEEP / 2 - 0.05, 0.16), (2 * HALF + 0.12, DEEP + 0.24, 0.08), 0.014)
    for i in range(3):
        s.use(marble(i % 2)).box((0, -0.24 - 0.10 * i, 0.10 - 0.045 * i), (2 * HALF - 0.30 + 0.12 * i, 0.22, 0.20 - 0.08 * i), 0.012)
    base = 0.20
    for side in (-1, 1):
        wing(s, side, noon)
    s.use(wall()).box((0, DEEP / 2 + 0.06, (HIGH + base) / 2), (2 * HALF - 0.10, DEEP - 0.12, HIGH - base), 0.008)
    f = 0.055
    doors(s, f, base, noon)
    fanlight(s, noon, f, base + 0.74, 0.38)
    for x in (-1.24, -0.80, 0.80, 1.24):
        column(s, x, -0.05, base, 0.088, HIGH - base - 0.02, marble)
    # what the columns carry, and the pediment with its sun
    s.use(marble(0)).box((0, DEEP / 2 - 0.08, HIGH + 0.06), (2 * HALF + 0.06, DEEP + 0.22, 0.14), 0.014)
    s.use(gilt()).box((0, -0.196, HIGH + 0.02), (2 * HALF + 0.05, 0.02, 0.022), 0.004)
    s.use(marble(1)).box((0, DEEP / 2 - 0.08, HIGH + 0.15), (2 * HALF + 0.20, DEEP + 0.32, 0.055), 0.012)
    z, up = HIGH + 0.178, 0.40
    s.use(marble(0)).slab([(-HALF - 0.05, z), (HALF + 0.05, z), (0, z + up)], -0.13, DEEP * 0.5)
    for sx in (-1, 1):
        s.use(marble(1)).tube([(sx * (HALF + 0.10), -0.165, z + 0.012), (0, -0.165, z + up + 0.030)], 0.040, 8)
        s.use(gilt()).ball((sx * (HALF + 0.06), -0.10, z + 0.075), 0.060, n=3)
    sunburst(s, 0, -0.140, z + 0.055, 0.25)
    s.use(gilt()).ball((0, -0.12, z + up + 0.09), 0.055, n=3)
    dome(s, noon, 0, DEEP * 0.62, z + 0.03, 0.94, 0.62)
    return s.mesh()


def lamps(noon):
    """What comes through its doors, as props.LAMPS has the others' flames."""
    if noon:  # the Glare: a road of light down the steps
        return tuple(((0, -0.35 - 0.55 * i, 0.42), 5.0 - 0.8 * i, "#fff0b8") for i in range(4))
    return (((0, -0.60, 0.42), 4.0), ((0, -1.2, 0.40), 3.0), ((-1.9, -0.45, 0.55), 1.2), ((1.9, -0.45, 0.55), 1.2))
