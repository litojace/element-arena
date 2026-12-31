"""What the Gardens are built with: swept tile roofs, cut stone, the Lantern
Yard's wall with its niches, and lanterns of stone, paper and glass."""
import math

from kit import TAU, hue, timber
from nature import leafy, leaves
from things import iron

from . import palette as P


def stone(n=0):
    return hue((P.STONE, "#9b94c2")[n % 2], second=P.STONE_LIT, moss=P.MOSS, mossy=0.32, mottle=0.16, grain=18, worn=0.4)


def wood(n=0):
    return timber((P.TIMBER, P.TIMBER_LIT)[n % 2], "#3a2540")


def tile(n=0):
    return hue((P.TILE, P.TILE_LIT)[n % 2], second="#5a5cb8", rough=0.45, mottle=0.12, worn=0.35, vary=0.02)


def trim():
    return hue(P.TRIM, second="#eac27a", rough=0.4, metal=0.35, worn=0.4, vary=0.02)


def flame(lit, colour=P.GLOW, power=1.5):
    """Paper or glass with a light behind it, or without one."""
    if lit:
        return hue(colour, second="#fff0b8", rough=0.6, glow=power, mottle=0.08, worn=0, vary=0)
    return hue("#9a92c4", second="#b7aedb", rough=0.6, mottle=0.08, worn=0, vary=0)


def swept_roof(s, at, a, b, top, h, lift=0.07, rib=0.062, ridge=True):
    """A hipped roof whose corners sweep up: `a` and `b` its half sizes at the
    eaves, `top` (half sizes) where it ends, rows of round tiles down it."""
    x0, y0, z0 = at
    ta, tb = top

    def point(side, u, v):
        """`side` 0 front, 1 right, 2 back, 3 left; u -1 to 1 along it, v from
        the eaves up."""
        k = v
        ha, hb = a + (ta - a) * k, b + (tb - b) * k
        z = z0 + h * v ** 1.35 + lift * abs(u) ** 5 * (1 - v) ** 2
        return {0: (x0 + u * ha, y0 - hb, z), 1: (x0 + ha, y0 + u * hb, z), 2: (x0 - u * ha, y0 + hb, z), 3: (x0 - ha, y0 - u * hb, z)}[side]

    vs = [0, 0.15, 0.32, 0.5, 0.68, 0.85, 1.0]
    for side in range(4):
        half = a if side % 2 == 0 else b
        n = max(4, round(2 * half / rib))
        us = [i / n * 2 - 1 for i in range(n + 1)]
        s.use(tile(0)).sheet([[point(side, u, v) for u in us] for v in vs], smooth=False)
        for u in us[1:-1]:
            s.use(tile(1)).tube([(x, y, z + 0.004) for x, y, z in (point(side, u, v) for v in vs)], 0.0125, 6)
            s.use(trim()).ball(point(side, u, 0.0), 0.0155, n=1)
        s.use(wood(0)).tube([(x, y, z - 0.012) for x, y, z in (point(side, u, 0.0) for u in us)], 0.013, 6)
        s.use(tile(0)).tube([(x, y, z + 0.012) for x, y, z in (point(side, 1.0, v) for v in vs)], 0.024, 8)
        s.use(trim()).ball(point(side, 1.0, 0.0), 0.027, n=2)
    # under the eaves it is closed
    s.use(wood(0)).box((x0, y0, z0 + 0.006), (a * 1.86, b * 1.86, 0.02), 0.004)
    if ridge:
        s.use(tile(0)).box((x0, y0, z0 + h + 0.012), (2 * ta + 0.05, 2 * tb + 0.05, 0.05), 0.012)
        for sx in (-1, 1):
            s.use(trim()).tube([(x0 + sx * (ta + 0.0), y0, z0 + h + 0.03), (x0 + sx * (ta + 0.045), y0, z0 + h + 0.055), (x0 + sx * (ta + 0.055), y0, z0 + h + 0.10)], [0.026, 0.022, 0.006], 8)


def courses(s, x0, x1, y, h, deep=0.20, rows=4):
    """A wall of cut stone from x0 to x1, tiles along its top."""
    s.use(hue(P.STONE_JOINT, worn=0)).box(((x0 + x1) / 2, y, h / 2 - 0.05), (x1 - x0, deep - 0.03, h + 0.08), 0.004)
    tall = h / rows
    for j in range(rows):
        x = x0
        first = True
        while x < x1 - 0.02:
            wide = min(x1 - x, s.rnd.uniform(0.20, 0.38) * (0.55 if first and j % 2 else 1))
            if x1 - x - wide < 0.10:
                wide = x1 - x
            s.use(stone(s.rnd.randrange(2))).box((x + wide / 2, y - s.rnd.uniform(0, 0.012), (j + 0.5) * tall - 0.01), (wide - 0.012, deep, tall - 0.012), 0.018)
            x, first = x + wide, False
    coping(s, x0 - 0.02, x1 + 0.02, y, h)


def coping(s, x0, x1, y, z, half=0.17, up=0.11):
    n = max(2, round((x1 - x0) / 0.062))
    for side in (-1, 1):
        s.use(tile(0)).sheet([[(x, y + side * half, z), (x, y, z + up)] for x in (x0, x1)][::-side], smooth=False)
        for i in range(n):
            x = x0 + (i + 0.5) / n * (x1 - x0)
            s.use(tile(1)).tube([(x, y + side * (half + 0.004), z + 0.002), (x, y, z + up + 0.003)], 0.012, 6)
            s.use(trim()).ball((x, y + side * (half + 0.006), z + 0.002), 0.0135, n=1)
    s.use(tile(0)).tube([(x0 - 0.01, y, z + up + 0.012), (x1 + 0.01, y, z + up + 0.012)], 0.028, 8)


def pillar(s, x, y, h, lit, half=0.14):
    """A capped pillar with a small flame in its niche."""
    s.use(stone(0)).box((x, y, 0.03), (2 * half + 0.06, 2 * half + 0.06, 0.12), 0.02)
    s.box((x, y, h / 2), (2 * half, 2 * half, h), 0.022)
    s.use(stone(1)).box((x, y, h + 0.02), (2 * half + 0.09, 2 * half + 0.09, 0.05), 0.014)
    s.lathe([(half * 1.35, h + 0.045), (0.015, h + 0.19)], 4, (x, y, 0), smooth=False)
    z = h * 0.50
    s.use(hue("#2b2348", worn=0)).slab([(x + 0.062 * math.cos(a), z + 0.03 + 0.062 * math.sin(a)) for a in [i * math.pi / 8 for i in range(9)]] + [(x - 0.062, z - 0.07), (x + 0.062, z - 0.07)], y - half - 0.006, y - half + 0.05)
    s.use(flame(lit)).ball((x, y - half - 0.006, z - 0.012), 0.034, (0.85, 0.5, 1.25), 2)


def ivy(s, x, y, z, wide, drop):
    leaf = leaves(P.HEDGE)
    for _ in range(9):
        u, v = s.rnd.uniform(-0.5, 0.5), s.rnd.random()
        leafy(s, (x + u * wide, y - 0.02, z - drop * v * (1 - abs(u))), 0.055 * (1.2 - 0.6 * v), leaf, (1.1, 0.5, 1.0), 16, (0.026, 0.040))


def stone_lantern(s, at, k, lit):
    """A garden lantern of stone, 0.62 tall at k 1."""
    x, y, z = at
    p = lambda prof, n=6, smooth=False: s.lathe([(r * k, h * k) for r, h in prof], n, at, smooth)
    s.use(stone(0))
    p([(0.165, -0.04), (0.165, 0.035), (0.125, 0.065)])
    p([(0.060, 0.06), (0.048, 0.18), (0.060, 0.27)], 14, True)
    s.use(stone(1))
    p([(0.075, 0.26), (0.145, 0.30), (0.145, 0.335), (0.10, 0.34)])
    s.use(flame(lit, power=2.2))
    p([(0.082, 0.34), (0.082, 0.455)])
    s.use(stone(0))
    for i in range(6):
        a = i * TAU / 6
        s.box((x + 0.095 * k * math.cos(a), y + 0.095 * k * math.sin(a), z + 0.40 * k), (0.030 * k, 0.030 * k, 0.13 * k), 0.004, (0, 0, a))
    p([(0.115, 0.452), (0.195, 0.475), (0.185, 0.492), (0.10, 0.545), (0.045, 0.575)])
    for i in range(6):
        a = i * TAU / 6
        s.ball((x + 0.188 * k * math.cos(a), y + 0.188 * k * math.sin(a), z + 0.492 * k), 0.022 * k, n=1)
    p([(0.030, 0.57), (0.047, 0.60), (0.030, 0.64), (0.004, 0.665)], 12, True)


def lantern_post(s, at, k, lit):
    """One of the Yard's great lanterns: a stone foot, an iron post, a glass
    house under a tiled hat. 1.14 tall at k 1."""
    x, y, z = at
    p = lambda prof, n=6, smooth=False: s.lathe([(r * k, h * k) for r, h in prof], n, at, smooth)
    s.use(stone(1)).box((x, y, z + 0.02 * k), (0.40 * k, 0.34 * k, 0.09 * k), 0.012)
    s.use(stone(0)).box((x, y, z + 0.10 * k), (0.28 * k, 0.24 * k, 0.09 * k), 0.012)
    s.use(iron())
    p([(0.060, 0.14), (0.042, 0.19), (0.040, 0.42), (0.060, 0.46), (0.12, 0.485), (0.15, 0.50), (0.15, 0.525)], 16, True)
    s.use(trim())
    p([(0.044, 0.30), (0.058, 0.315), (0.044, 0.33)], 16, True)
    s.use(flame(lit, power=2.2))
    p([(0.118, 0.525), (0.150, 0.84)])
    s.use(iron())
    for i in range(6):
        a = i * TAU / 6
        c, q = math.cos(a), math.sin(a)
        s.tube([(x + 0.126 * k * c, y + 0.126 * k * q, z + 0.52 * k), (x + 0.158 * k * c, y + 0.158 * k * q, z + 0.85 * k)], 0.011 * k, 6)
    s.use(tile(0))
    p([(0.16, 0.84), (0.235, 0.845), (0.225, 0.87), (0.12, 0.96), (0.03, 1.03)])
    s.use(trim())
    p([(0.022, 1.02), (0.038, 1.055), (0.022, 1.09), (0.003, 1.12)], 12, True)


def paper_lanterns(s, a, b, sag, many, r, lit):
    """Round paper lanterns on a cord from a to b."""
    at = lambda u: tuple(a[i] + (b[i] - a[i]) * u for i in (0, 1)) + (a[2] + (b[2] - a[2]) * u - sag * 4 * u * (1 - u),)
    s.use(hue("#3a2540")).tube([at(i / 16) for i in range(17)], 0.0065, 5)
    for i in range(many):
        x, y, z = at((i + 0.7) / (many + 0.4))
        s.use(flame(lit, P.PAPERS[i % 4], 0.52))
        s.lathe([(r * (math.sin(math.pi * (0.10 + 0.80 * u)) ** 0.75) * (1 - 0.03 * (j % 2)), -2.1 * r * u) for j, u in enumerate([k / 12 for k in range(13)])], 16, (x, y, z - 0.016))
        s.use(hue("#3a2540"))
        for dz in (-0.010, -2.1 * r - 0.018):
            s.lathe([(r * 0.42, dz - 0.008), (r * 0.42, dz + 0.008)], 12, (x, y, z))
