"""The stop's shelter: a copper roof on iron posts, glass at its back, a
bench, and a timetable with nothing on it but its rows."""
import math

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue

from .views import PANEL

UNIT, ROW, WIDE = 690, 684, 620
W, DEEP, WALL, ROOF = 2.0, 0.72, 1.06, 0.26        # its own size, before it is made to fit


def roof(s):
    """Sheets of copper bent over a low curve, a seam between each two."""
    f, b, half = -DEEP / 2 - 0.16, DEEP / 2 + 0.12, W / 2 + 0.13
    curve = [(f + (b - f) * i / 12, WALL + ROOF * math.sin(math.pi * (0.10 + 0.86 * i / 12))) for i in range(13)]
    n = 13
    for i in range(n):
        x0, x1 = (-half + 2 * half * (i + k) / n for k in (0, 1))
        s.use(P.copper(i % 4 == 2)).sheet([[(x, y, z) for x in (x0, x1)] for y, z in curve], both=True)
        s.use(P.copper()).tube([(x0, y, z + 0.006) for y, z in curve], 0.012, 6)
    s.tube([(half, y, z + 0.006) for y, z in curve], 0.018, 6)
    s.use(P.copper(True)).box((0, f, curve[0][1] - 0.02), (2 * half + 0.03, 0.05, 0.065), 0.012)
    s.use(P.copper(True)).box((0, b, curve[-1][1] - 0.02), (2 * half + 0.03, 0.05, 0.065), 0.012)


def back(s):
    y = DEEP / 2 - 0.03
    s.use(hue("#2b2f4c", second="#383e5f", rough=0.42, mottle=0.12, worn=0, vary=0)).box((0, y, 0.60), (W * 0.90, 0.014, 0.80), 0.004)
    s.use(P.iron())
    for x in (-0.33, 0.33):
        s.box((x, y - 0.012, 0.60), (0.034, 0.034, 0.82), 0.005)
    for z in (0.20, 1.0):
        s.box((0, y - 0.012, z), (W * 0.92, 0.034, 0.034), 0.005)


def bench(s):
    y = 0.10
    for dy in (-0.09, 0.0, 0.09):
        s.use(P.wood()).box((0.10, y + dy, 0.29), (1.06, 0.078, 0.032), 0.007)
    for z in (0.43, 0.54):
        s.box((0.10, y + 0.17, z), (1.06, 0.030, 0.085), 0.007)
    s.use(P.iron())
    for x in (-0.30, 0.50):
        s.box((x, y, 0.14), (0.034, 0.22, 0.28), 0.006).box((x, y + 0.155, 0.42), (0.030, 0.026, 0.32), 0.005)


def timetable(s):
    x, y, z = -0.70, DEEP / 2 - 0.075, 0.66
    s.use(P.iron()).box((x, y + 0.012, z), (0.40, 0.024, 0.50), 0.008)
    s.use(P.plain(P.CREAM, second="#fbf3df")).box((x, y - 0.004, z), (0.355, 0.012, 0.455), 0.004)
    s.use(P.plain("#8d8aa6"))
    for i in range(7):
        s.box((x, y - 0.012, z + 0.17 - i * 0.056), (0.28, 0.004, 0.012), 0.001)


def stand():
    away = PANEL.away_at(ROW)
    k = WIDE * away / PANEL.focal / W
    x, y = PANEL.spot(UNIT, away)
    s = Shape("shelter", 7)
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.use(P.iron()).box((sx * (W / 2 - 0.04), sy * (DEEP / 2 - 0.03), WALL / 2 + 0.03), (0.062, 0.062, WALL + 0.10), 0.010)
            s.use(P.steel(2)).box((sx * (W / 2 - 0.04), sy * (DEEP / 2 - 0.03), 0.03), (0.125, 0.125, 0.06), 0.012)
    back(s)
    roof(s)
    bench(s)
    timetable(s)
    kit.stand(s.mesh(), (x, y + DEEP / 2 * k, 0), k, index=THING)
