"""What the astronomer lives among: lit windows and a chart on the wall, an
armillary sphere, two cases of books, the rug it nods off on."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from heights import palette as P
from heights.crescent import star
from heights.pillows import CLOTHS, cloth
from heights.props import glow, marble, wood
from kinds import LITTLE, THING
from kit import Shape, hue
from lantern_yard.lamps import glow as shine
from marblework import arch
from things import gold, rope

from .views import MIDDLE, PANEL, R, RING

WINDOWS = ((1130, 566), (2580, 566))
CHART = (880, 0.70)
CASES = (330, 3215)


def on_wall(unit):
    """Where the wall is behind a place across the picture, and the turn that
    makes a thing face the room there."""
    m = (unit - 1800) / PANEL.focal
    a, b, c = 1 + m * m, -2 * MIDDLE, MIDDLE ** 2 - (R - 0.005) ** 2
    y = (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a)
    x = m * y
    return x, y, math.atan2(y - MIDDLE, x) - math.pi / 2


def windows():
    for unit, row in WINDOWS:
        x, y, turn = on_wall(unit)
        z = PANEL.eye + (PANEL.horizon - row) * y / PANEL.focal
        s = Shape("lancet", unit)
        s.use(marble(0)).slab(arch(0, -0.17, 0.125, 0.40), -0.030, 0.03)
        s.use(marble(1)).box((0, -0.045, -0.180), (0.30, 0.09, 0.030), 0.006)
        s.use(glow("#ffc878", 0.85)).slab(arch(0, -0.14, 0.088, 0.335), -0.036, 0.0)
        s.use(gold()).box((0, -0.040, 0.02), (0.010, 0.012, 0.33), 0.002)
        for up in (-0.05, 0.05):
            s.box((0, -0.040, up), (0.175, 0.012, 0.010), 0.002)
        kit.stand(s.mesh(), (x, y, z), 1, turn, THING)
        shine((x * 0.90, MIDDLE + (y - MIDDLE) * 0.90, z), 2.6, "#ffb45e", 0.10)


def chart():
    unit, top = CHART
    x, y, turn = on_wall(unit)
    s, r = Shape("star-chart", 3), np.random.default_rng(4)
    w, h = 0.34, 0.44
    s.use(rope()).tube([(-w / 2 + 0.02, -0.03, 0), (0, -0.03, RING - 0.07 - top), (w / 2 - 0.02, -0.03, 0)], 0.005, 5)
    s.use(gold()).tube([(-w / 2 - 0.05, -0.03, 0), (w / 2 + 0.05, -0.03, 0)], 0.013, 10)
    for sx in (-1, 1):
        s.ball((sx * (w / 2 + 0.055), -0.03, 0), 0.020, n=2)
    s.use(hue("#33296e", second="#443a8a", mottle=0.12, worn=0, vary=0))
    wave = lambda u, v: -0.022 - 0.010 * math.sin(u * 9 + 1) * v
    s.sheet([[(u * w, wave(u, v), -v * (h - 0.05 * abs(2 * u))) for u in np.linspace(-0.5, 0.5, 17)] for v in np.linspace(1, 0, 14)], smooth=True)
    spots = [(float(u) * w, -float(v) * h) for u, v in zip(np.linspace(-0.36, 0.36, 7), r.uniform(0.18, 0.78, 7))]
    s.use(gold()).tube([(a, -0.042, b) for a, b in spots], 0.0035, 5)
    s.use(hue("#ffe6a0", glow=0.3, worn=0, vary=0))
    for a, b in spots:
        star(s, (a, -0.046, b), 0.020, 0.006)
    kit.stand(s.mesh(), (x, y, top), 1, turn, THING)


def armillary(unit=2760, row=832):
    y = PANEL.away_at(row)
    x, _ = PANEL.spot(unit, y)
    s = Shape("armillary", 5)
    s.use(wood(0)).lathe([(0.10, 0), (0.10, 0.02), (0.035, 0.05), (0.028, 0.14), (0.040, 0.18), (0.024, 0.225)], 20)
    s.lathe([(0.03, 0.222), (0.150, 0.232), (0.156, 0.244), (0.150, 0.256), (0.02, 0.256)], 40)
    s.use(gold()).lathe([(0.055, 0.256), (0.050, 0.27), (0.016, 0.29), (0.014, 0.335), (0.0, 0.335)], 20)
    mid, big = 0.445, 0.115
    for tilt, spin, r in ((0, 0, big), (math.pi / 2, 0.5, big * 0.985), (1.15, 1.3, big * 0.93), (0.41, 2.2, big * 0.93)):
        s.move((0, 0, mid), (tilt, 0, spin))
        s.tube([(r * math.cos(i * math.tau / 48), r * math.sin(i * math.tau / 48), 0) for i in range(49)], 0.0065, 7)
        s.move()
    s.tube([(-0.05, 0, mid - 0.115), (0.05, 0, mid + 0.115)], 0.004, 6)
    s.use(hue("#7fb4dc", second="#8fce9e", rough=0.4, worn=0.2, vary=0)).ball((0, 0, mid), 0.034, n=3)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def books():
    for i, unit in enumerate(CASES):
        x, y, turn = on_wall(unit)
        s, r = Shape("bookcase", i), np.random.default_rng(50 + i)
        w, h, deep = 0.62, 0.74, 0.17
        s.use(wood(0))
        for sx in (-1, 1):
            s.box((sx * w / 2, -deep / 2 - 0.05, h / 2), (0.034, deep, h), 0.005)
        s.box((0, -deep / 2 - 0.05, h), (w + 0.07, deep + 0.03, 0.034), 0.006)
        s.use(wood(1)).box((0, -0.045, h / 2), (w, 0.016, h), 0.003)
        for j in range(3):
            up = 0.045 + j * 0.232
            s.use(wood(0)).box((0, -deep / 2 - 0.05, up), (w, deep, 0.024), 0.004)
            at = -w / 2 + 0.03
            while at < w / 2 - 0.05:
                thick, tall = float(r.uniform(0.020, 0.040)), float(r.uniform(0.125, 0.180))
                if r.random() < 0.12:
                    at += 0.05
                    continue
                s.use(cloth((*CLOTHS, P.PLUM)[int(r.integers(6))])).box((at + thick / 2, -deep / 2 - 0.065, up + 0.012 + tall / 2), (thick - 0.003, 0.115, tall), 0.004, (0, float(r.uniform(-0.03, 0.03)), 0))
                s.use(gold()).box((at + thick / 2, -deep / 2 - 0.1235, up + 0.012 + tall * 0.78), (thick - 0.002, 0.002, 0.007), 0.0005)
                at += thick
        kit.stand(s.mesh(), (x, y, 0), 1, turn, THING)


def rug(unit=1352, row=838):
    y = PANEL.away_at(row)
    x, _ = PANEL.spot(unit, y)
    s = Shape("rug", 7)
    for r, z, col in ((0.385, 0.012, P.LILAC), (0.325, 0.015, P.CREAM), (0.285, 0.018, P.ROSE), (0.12, 0.020, P.CREAM)):
        s.use(cloth(col)).lathe([(r, 0.0), (r, z - 0.004), (r - 0.006, z), (0.001, z)], 72, (x, y, 0), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    s = Shape("rug-fringe", 8).use(cloth(P.CREAM))
    for i in range(260):
        a = i * math.tau / 260
        s.tube([(x + 0.383 * math.cos(a), y + 0.383 * math.sin(a), 0.006), (x + 0.400 * math.cos(a + 0.01), y + 0.400 * math.sin(a + 0.01), 0.003)], 0.0022, 4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def stand():
    windows()
    chart()
    armillary()
    books()
    rug()
