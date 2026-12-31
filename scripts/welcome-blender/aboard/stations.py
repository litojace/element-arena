"""Where the crew works on the main deck: the galley, the chart table and the
ship's bell. The wheel and the compass have files of their own."""
import math

import comickit  # noqa: F401
import numpy as np
from kinds import LITTLE
from measure import ROUND, Place

from . import paints
from .compass import binnacle
from .turning import bar, stood
from .wheel import wheel


# ------------------------------------------------------------------ the galley
def galley():
    """An iron stove with a fire, a bread oven, a soup pot and spice jars."""
    p, w, deep = Place(-216, 14), 82, 14
    s = p.shape("stove", 91)
    half = w / 2
    s.use(paints.iron())
    for x in (-half + 7, half - 7):
        for y in (3, deep - 3):
            s.box((x, y, 2.4), (8, 3, 5.6), 0.8)
    s.box((0, deep / 2, 16.4), (w - 2, deep - 1, 24), 1.2)
    s.box((0, deep / 2, 5.2), (w + 1, deep, 2.6), 0.8)
    s.use(paints.marble(0)).box((0, deep / 2 - 0.5, 30.6), (w + 7, deep + 3, 4.6), 1.2)
    fire(s, -17, 15.6)
    s.use(paints.wood(1)).box((19.5, 0.0, 15.8), (30, 1.6, 17), 0.8)
    s.use(paints.wood(0)).box((19.5, -0.7, 15.2), (25, 0.8, 11.5), 0.6)
    s.use(paints.gold()).tube([(12, -0.6, 21.5), (12, -2.2, 21.5), (27, -2.2, 21.5), (27, -0.6, 21.5)], 0.9, 8, about=(0, 0, 1))
    stood(s)
    soup(-27, 6.6, 32.8)
    for x, col in ((24.5, "ROSE"), (35, "MINT")):
        jar(x, 5, 32.8, col)


def fire(s, x, z):
    """The fire's round-cornered door, its light between the bars."""
    round_ = lambda w, h, r: [(x + sx * (w - r) + r * math.cos(a), z + sz * (h - r) + r * math.sin(a)) for sx, sz, q in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in np.linspace(q * math.pi / 2, (q + 1) * math.pi / 2, 7)][::-1]
    s.use(paints.gold()).slab(round_(14, 9.5, 5), -1.4, 0.8)
    s.use(paints.glow("#ff9d3c", 1.25)).slab(round_(11.4, 7, 4), -1.6, -1.2)
    s.use(paints.iron())
    for k in (-6, 0, 6):
        s.tube([(x + k, -1.9, z - 8.4), (x + k, -1.9, z + 8.4)], 0.95, 8)


def soup(x, y, z):
    p = Place(-216, 14)
    s = p.shape("soup", 93)
    s.use(paints.copper()).lathe([(9, 0), (12.6, 1.2), (14, 5), (14, 15.5)], 44, (x, y, z), close=False)
    s.lathe([(12.6, 15.5), (12.6, 10)], 44, (x, y, z), close=False)
    s.use(paints.gold()).lathe([(12.4, 15.4), (13.6, 16.8), (15.0, 16.2), (14.4, 14.4)], 44, (x, y, z), close=False)
    for side in (-1, 1):
        s.tube([(x + side * a, y - 2, z + b) for a, b in ((13.4, 12.6), (17.0, 12.8), (17.6, 10.6), (16.6, 8.8), (13.6, 8.6))], 0.95, 8, about=(0, 1, 0))
    stood(s)
    f = p.shape("broth", 94)
    f.use(paints.hue("#e8803f", second="#f3a052", rough=0.6, worn=0, vary=0)).lathe([(12.7, 13.6), (0.1, 14.3)], 40, (x, y, z), close=False)
    for dx, dy, r, col in ((-6, -3, 2.3, "MINT"), (0.5, 2, 2.6, "CREAM"), (6, -2, 2.2, "ROSE"), (-1, -6, 2.0, "BUTTER"), (4, 6, 2.0, "CREAM")):
        f.use(paints.fabric(col)).ball((x + dx, y + dy, z + 14.4), r, (1, 1, 0.62), 3)
    stood(f, LITTLE)


def jar(x, y, z, col):
    s = Place(-216, 14).shape("jar", 95, ROUND)
    y = y * 1.85  # as deep on the stove as the pot, whose plan is drawn deeper
    s.use(paints.fabric(col)).lathe([(3.4, 0), (4.4, 0.8), (4.4, 7.4), (3.2, 9)], 24, (x, y, z))
    s.use(paints.rope()).lathe([(3.5, 8.6), (4.0, 9.2), (4.0, 11.2), (3.4, 11.8)], 24, (x, y, z))
    stood(s)


# ------------------------------------------------------------- the chart table
SLOPE = 0.48  # the top leans toward us, as a chart table's does


def chart_table():
    p = Place(-124, 79)
    s = p.shape("table", 101)
    deep = 18
    front, back = 18.5, 18.5 + deep * SLOPE
    for x in (-1, 1):
        for y, top in ((3, front), (deep - 3, back)):
            s.use(paints.wood(0)).tube([(x * 38, y - (2 if y < 9 else -2), 0), (x * 33, y, top)], [1.9, 2.4], 10)
        s.use(paints.wood(1)).tube([(x * 37, 1, 6), (x * 37, deep - 1, 6)], 1.4, 8)
    s.use(paints.wood(1)).tube([(-37, deep / 2, 6), (37, deep / 2, 6)], 1.5, 10)
    top = lambda y, out=0.0: front + y * SLOPE + out
    for i in range(3):
        y0, y1 = deep * i / 3 - 1, deep * (i + 1) / 3 - 1.4
        s.use(paints.wood(i % 2)).add([(-43, y0, top(y0)), (43, y0, top(y0)), (43, y1, top(y1)), (-43, y1, top(y1)), (-43, y0, top(y0, 3)), (43, y0, top(y0, 3)), (43, y1, top(y1, 3)), (-43, y1, top(y1, 3))], [(0, 1, 5, 4), (4, 5, 6, 7), (1, 2, 6, 5), (3, 0, 4, 7), (2, 3, 7, 6), (3, 2, 1, 0)])
    s.use(paints.wood(1)).box((0, -1.2, top(0, 0.6)), (87, 1.6, 6.2), 0.8)      # what keeps things from sliding off
    s.use(paints.gold()).box((0, -2.1, top(0, -1.6)), (87, 0.5, 1.1), 0.2)
    stood(s)
    chart(p, lambda y: top(y, 3.3), front)
    candle(p, 34.5, 5, top(5, 3.0))


def chart(p, top, front):
    """The sky's islands on a chart, its near edge over the table's front."""
    s = p.shape("chart", 103)
    path = [(16, top(16)), (11, top(11)), (5, top(5)), (0.4, top(0.4) + 0.5), (-2.6, top(0) - 0.6), (-3.2, front - 2), (-3.4, front - 7), (-3.0, front - 11)]
    curl = lambda x, i: 1.6 * (abs(x) / 27) ** 4 * (1 if i == 0 else 0)
    s.use(paints.paper()).sheet([[(x + (0.6 if i == 7 else 0), y, z + curl(x, i) + (0.9 * math.cos(x / 9) if i == 7 else 0)) for x in np.linspace(-27, 26, 24)] for i, (y, z) in enumerate(path)][::-1])
    stood(s)
    d = p.shape("chart-marks", 104)
    for x, y, r, col in ((-16, 8, 5.6, "MINT"), (2, 11, 4.6, "SKY"), (16, 6, 5.2, "LILAC")):
        island(d, top, x, y, r, col)
    d.use(paints.ink())
    face = -3.75
    for i in range(7):       # the way there, and the cross at its end
        x = -17 + i * 4.4
        z = front - 5.2 - 1.6 * math.sin(math.pi * i / 7)
        bar(d, (x, z), (x + 2.4, z + 0.2 * (i - 3)), 0.1, 0.75, (face, face + 0.3))
    for k in (-1, 1):
        bar(d, (13.6, front - 4.8 - 1.9 * k), (17.6, front - 4.8 + 1.9 * k), 0.1, 1.0, (face, face + 0.3))
    stood(d, LITTLE)


def island(s, top, x, y, r, col):
    """An island painted on the chart, inked round its shore."""
    shore = [(r * (1 + 0.12 * math.sin(3 * a + x)) * math.cos(a), r * 0.95 * (1 + 0.10 * math.cos(2 * a + x)) * math.sin(a)) for a in np.linspace(0, math.tau, 33)]
    on = lambda k, out: [(x + k * u, y + k * v, top(y + k * v) + out) for u, v in shore]
    s.use(paints.ink()).sheet([on(0.02, 0.15), on(1.0, 0.15)][::-1])
    s.use(paints.fabric(col)).sheet([on(0.02, 0.3), on(0.86, 0.3)][::-1])


def candle(p, x, y, z):
    s = p.shape("candle", 105, ROUND)
    y *= 1.85
    s.use(paints.gold()).lathe([(4.0, 0), (5.8, 1.6), (5.4, 2.0), (2.4, 1.2)], 28, (x, y, z), close=False)
    s.use(paints.fabric("CREAM")).lathe([(2.1, 1.0), (2.0, 11), (1.4, 11.8)], 20, (x, y, z))
    s.use(paints.ink()).tube([(x, y, z + 11.4), (x + 0.4, y, z + 13.8)], 0.36, 5)
    stood(s)


# -------------------------------------------------------------- the ship's bell
def bell():
    """In a frame of its own, a cord on its clapper."""
    p = Place(390, 18)
    s = p.shape("bell-frame", 141)
    for x in (-18, 18):
        s.use(paints.wood(1)).box((x, 2, 2), (7, 17, 4.6), 0.8)
        s.use(paints.wood(0)).box((x, 2, 40), (5, 2.4, 76), 0.7)
        for y in (-1, 1):
            s.use(paints.wood(1)).tube([(x, 2 + y * 6.4, 4), (x, 2 + y * 0.8, 17)], 1.1, 8)
    s.use(paints.wood(1)).box((0, 2, 80.5), (52, 3.6, 6.4), 1.0)
    s.use(paints.gold())
    for x in (-25, 25):
        s.box((x, 2, 80.5), (3, 4.2, 7.4), 0.6)
    s.box((0, 2, 80.5), (7, 4.4, 7.6), 0.6)
    stood(s)
    b = p.shape("bell", 144, 1.15)
    y = 2 * 2.1
    b.use(paints.gold()).tube([(3.0 * math.cos(a), y, 75.4 + 2.6 * math.sin(a)) for a in np.linspace(0, math.tau, 21)], 0.95, 8)
    b.lathe([(14.6, 42), (14.9, 43), (13.0, 45.4), (10.6, 50), (9.4, 57), (8.8, 64), (7.0, 69.5), (3.6, 72.6), (0.2, 73.4)], 48, (0, y, 0), close=False)
    for z, r in ((46.4, 12.6), (62.5, 9.2)):
        b.lathe([(r - 0.3, z - 0.9), (r + 0.6, z - 0.5), (r + 0.6, z + 0.5), (r - 0.4, z + 0.9)], 48, (0, y, 0), close=False)
    b.use(paints.iron()).ball((0, y, 41.4), 2.6, n=3)
    b.use(paints.rope()).tube([(0, y, 40), (0.3, y, 34), (0, y, 28)], 0.8, 8)
    b.use(paints.fabric("ROSE")).ball((0, y, 26.8), 2.9, (1, 1, 1.15), 3)
    stood(b)


PARTS = {"wheel": wheel, "binnacle": binnacle, "galley": galley, "chart-table": chart_table, "bell": bell}
