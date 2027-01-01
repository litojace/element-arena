"""What stands on the teahouse's mats: the kettle over its hearth, the
standing lamp, two tables nobody sits at (paint/gardens-indoors.ts). The tables
the guests use are the comic's own props."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from gardens.masonry import wood
from kinds import PAVING, THING
from kit import Shape, hue

from .views import AWAY, spot

HEARTH, LAMP = (1050, 714), (1965, 684)
LAMP_TALL = 226


def mats():
    """Straw mats, two to a bay, laid like bricks, edged with cloth."""
    s = Shape("teahouse-mats", 8)
    straw = [hue(c, second=d, mottle=0.16, grain=20, bump=0.3, worn=0, vary=0, wood=w) for c, d, w in (("#c2bf9c", "#d4cfa8", True), ("#b6b494", "#c8c4a0", True))]
    cloth = hue("#2c4a5c", second="#3a5c6c", mottle=0.2, worn=0.1, vary=0)
    s.use(hue("#3c3a3c", worn=0, vary=0)).box((0, AWAY / 2, -0.05), (12, AWAY + 0.5, 0.02), 0.001)
    long, deep, y, row = 1.12, 0.56, AWAY - 0.06, 0
    while y > 2.6:
        for k in range(-6, 7):
            x = (k + 0.5 * (row % 2)) * long
            if abs(x) - long < y * 0.64:
                s.use(straw[(k + row) % 2]).box((x, y - deep / 2, -0.02), (long - 0.004, deep - 0.005, 0.04), 0.004)
                for side in (-1, 1):
                    s.use(cloth).box((x + side * (long / 2 - 0.022), y - deep / 2, -0.0185), (0.036, deep - 0.005, 0.042), 0.002)
        y, row = y - deep, row + 1
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def kettle(s, x, y, z, r):
    iron = hue("#33304a", second="#4c4868", rough=0.45, mottle=0.2, worn=0.5, vary=0)
    s.use(iron).lathe([(0.0, 0), (0.55 * r, 0), (0.92 * r, 0.30 * r), (r, 0.66 * r), (0.86 * r, 1.02 * r), (0.52 * r, 1.24 * r), (0.50 * r, 1.30 * r), (0.0, 1.38 * r)], 34, (x, y, z))
    for row, (rr, h) in enumerate(((0.985, 0.80), (0.90, 0.98), (0.74, 1.13))):
        n = 30 - 4 * row
        for i in range(n):
            a = math.tau * (i + 0.5 * (row % 2)) / n
            s.ball((x + rr * r * math.cos(a), y + rr * r * math.sin(a), z + h * r), 0.040 * r, n=1)
    s.ball((x, y, z + 1.45 * r), 0.10 * r, n=2)
    s.tube([(x + 0.86 * r, y, z + 0.55 * r), (x + 1.22 * r, y, z + 0.72 * r), (x + 1.42 * r, y, z + 1.14 * r)], [0.20 * r, 0.14 * r, 0.10 * r], 12)
    arch = [(x + 0.74 * r * math.cos(a), y, z + (1.10 + 0.78 * math.sin(a)) * r) for a in np.linspace(0, math.pi, 15)]
    s.use(wood(0)).tube(arch, 0.055 * r, 9)
    return z + 1.88 * r


def hearth():
    """A square of ash sunk in the floor, embers in it, the kettle on its hook."""
    x, y, k = spot(*HEARTH)
    half = 125 * k
    s = Shape("teahouse-hearth", 5)
    for side in (-1, 1):
        s.use(wood(1)).box((x + side * half * 0.93, y, 0.016), (half * 0.15, half * 2, 0.055), 0.008)
        s.box((x, y + side * half * 0.93, 0.016), (half * 1.72, half * 0.15, 0.055), 0.008)
    s.use(hue("#6a5c70", second="#8a7a86", mottle=0.5, grain=26, bump=0.6, worn=0, vary=0)).box((x, y, 0.004), (half * 1.74, half * 1.74, 0.02), 0.002)
    r = s.rnd
    coal = hue("#ff8a3a", second="#ffc070", glow=1.6, mottle=0.5, grain=40, worn=0, vary=0)
    char = hue("#2a2030", second="#4a3440", worn=0.4, vary=0)
    for i in range(16):
        a, q = r.uniform(0, math.tau), r.uniform(0, 0.40) * half
        s.use(coal if i % 3 else char).ball((x + q * math.cos(a) * 1.2, y + q * math.sin(a), 0.026), r.uniform(0.016, 0.026), (1.2, 1, 0.8), 1, 0.4)
    top = kettle(s, x, y, 0.105, 0.112)
    iron = hue("#2b2840", worn=0.4, vary=0)
    s.use(iron).tube([(x - 0.028, y, top + 0.015), (x - 0.02, y, top - 0.012), (x, y, top - 0.018), (x + 0.012, y, top + 0.004), (x, y, top + 0.05), (x, y, top + 0.16)], 0.007, 7)
    s.use(wood(0)).tube([(x, y, top + 0.14), (x, y, 1.5)], 0.013, 9)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    return x, y


def lamp():
    """A tall paper box in a timber frame."""
    x, y, k = spot(*LAMP)
    tall, w = LAMP_TALL * k, LAMP_TALL * k * 0.42
    s = Shape("teahouse-lamp", 6)
    z0, z1 = tall * 0.28, tall
    s.use(hue("#ffb757", second="#ffd58e", glow=1.15, mottle=0.12, worn=0, vary=0)).box((x, y, (z0 + z1) / 2), (w * 0.94, w * 0.94, z1 - z0), 0.002)
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.use(wood(0)).box((x + sx * w / 2, y + sy * w / 2, tall / 2 + 0.012), (0.024, 0.024, tall + 0.024), 0.004)
    for z, thick in ((tall, 0.022), (z0 + (z1 - z0) * 0.66, 0.010), (z0 + (z1 - z0) * 0.33, 0.010), (z0, 0.022), (tall * 0.10, 0.018)):
        for side in (-1, 1):
            s.box((x, y + side * w / 2, z), (w + 0.03, 0.020, thick), 0.003)
            s.box((x + side * w / 2, y, z), (0.020, w + 0.03, thick), 0.003)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    return x, y, tall, w


def cushion(s, x, y, w, colour):
    s.use(hue(colour, second=colour, mottle=0.2, grain=30, bump=0.4, worn=0.2, vary=0))
    n = 10
    high = lambda u, v: 0.004 + 0.026 * (max(0.0, 1 - abs(u) ** 4) * max(0.0, 1 - abs(v) ** 4)) ** 0.5 - 0.014 * math.exp(-(u * u + v * v) * 22)
    side = lambda u, v: w / 2 * u * (1 - 0.05 * (1 - v * v))
    s.sheet([[(x + side(u, v), y + side(v, u), high(u, v)) for u in np.linspace(-1, 1, n * 2 + 1)] for v in np.linspace(-1, 1, n * 2 + 1)])
    s.use(hue("#e8c878", worn=0, vary=0)).ball((x, y, high(0, 0) + 0.003), 0.007, (1, 1, 0.6), 1)


def table(unit, row, seed, tones):
    """A low table with a pot and a cup, its cushions tucked in."""
    x, y, k = spot(unit, row)
    w, tall, deep = 250 * k, 62 * k, 0.24
    s = Shape(f"teahouse-table-{seed}", seed)
    y += deep / 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.use(wood(0)).box((x + sx * w * 0.44, y + sy * deep * 0.40, tall / 2), (0.034, 0.034, tall), 0.006)
        s.box((x + sx * w * 0.44, y, tall * 0.74), (0.020, deep * 0.8, 0.022), 0.003)
    s.box((x, y - deep * 0.40, tall * 0.76), (w * 0.88, 0.016, 0.026), 0.003)
    for i in range(3):
        s.use(wood(i % 2)).box((x, y + (i - 1) * deep / 3, tall), (w, deep / 3 - 0.003, 0.030), 0.006)
    for side, tone in zip((-1, 1), tones):
        cushion(s, x + side * 190 * k, y - 0.01, 0.235, tone)
    top = tall + 0.015
    blue = hue("#33498c", second="#5a74b8", rough=0.2, mottle=0.2, worn=0.1, vary=0)
    r = 0.040
    s.use(blue).lathe([(0.0, 0), (0.6 * r, 0), (r, 0.6 * r), (0.8 * r, 1.15 * r), (0.4 * r, 1.35 * r), (0.0, 1.42 * r)], 22, (x - 34 * k, y, top))
    s.ball((x - 34 * k, y, top + 1.5 * r), 0.15 * r, n=2)
    s.tube([(x - 34 * k + 0.8 * r, y, top + 0.6 * r), (x - 34 * k + 1.3 * r, y, top + 0.9 * r), (x - 34 * k + 1.5 * r, y, top + 1.3 * r)], [0.2 * r, 0.14 * r, 0.10 * r], 8)
    s.use(wood(1)).tube([(x - 34 * k + 0.7 * r * math.cos(a), y, top + (1.1 + 0.8 * math.sin(a)) * r) for a in np.linspace(0, math.pi, 11)], 0.06 * r, 7)
    s.use(hue("#e8e2f4", rough=0.25, worn=0, vary=0)).lathe([(0.012, 0), (0.021, 0.014), (0.024, 0.032), (0.021, 0.032), (0.016, 0.012), (0.0, 0.008)], 18, (x + 38 * k, y - 0.03, top), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    mats()
    table(420, 750, 2, ("#d8b04e", "#a03a63"))
    table(3120, 744, 4, ("#7a63d6", "#a03a63"))
    return hearth(), lamp()
