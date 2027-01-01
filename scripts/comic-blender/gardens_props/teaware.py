"""The teahouse's low tables, its pots and cups, seen near
(paint/gardens-indoors.ts lowTable, teapot, cup), and the lamp's light on them."""
import math

import trailkit  # noqa: F401
import numpy as np
from gardens_moon import moonlight
from kit import hue, timber
from teahouse_row.lamps import burn

GLAZE = {"maple": ("#8c2d5c", "#b34470"), "water": ("#33498c", "#5a74b8"), "paper": ("#e8e2f4", "#ffffff"), "plum": ("#8a78c8", "#a99ae0")}


def wood(n):
    """Old and dark, polished by sleeves."""
    return timber(("#402a28", "#4b322c")[n % 2], "#22151a")


def glaze(name):
    return hue(GLAZE[name][0], second=GLAZE[name][1], rough=0.24, mottle=0.16, worn=0.12, vary=0)


def low_table(s, e, middle, foot, wide, tall, deep):
    """Its front feet on `foot`; back comes how high its boards lie."""
    u = e.px()
    x, y, z = e.at(middle, foot)
    w, h, board = wide * u, tall * u, max(9, tall * 0.16) * u
    for sx in (-1, 1):
        for sy in (0.04, 0.96):
            s.use(wood(0)).box((x + sx * w * 0.45, y + sy * deep, z + h / 2), (18 * u, 18 * u, h), 0.004)
        s.box((x + sx * w * 0.45, y + deep / 2, z + h * 0.72), (10 * u, deep, 12 * u), 0.002)
    s.box((x, y + 0.03 * deep, z + h * 0.76), (w * 0.9, 9 * u, 13 * u), 0.002)
    for i in range(2):
        s.use(wood(i % 2)).box((x, y + (i + 0.5) * deep / 2, z + h - board / 2 + s.rnd.uniform(-0.0008, 0.0008)), (w, deep / 2 - 0.002, board), 0.0025)
    return x, y, z + h


def rounded(points, many=6):
    """The same line without its corners (Catmull-Rom), `many` steps to each."""
    p = np.array([points[0], *points, points[-1]], float)
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, many, endpoint=False):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return [*out, tuple(p[-1])]


def teapot(s, at, r, colour):
    """Its foot at `at`: studs round its shoulder, the spout on the right."""
    x, y, z = at
    s.use(glaze(colour))
    turned = lambda line: s.lathe([(q * r, h * r) for q, h in line], 72, at, close=False)
    turned([(0, 0), (0.52, 0), (0.54, 0.07)] + rounded([(0.56, 0.10), (0.78, 0.20), (0.95, 0.42), (1.0, 0.70), (0.93, 0.96), (0.74, 1.16), (0.51, 1.27)]) + [(0.48, 1.22)])
    turned([(0.47, 1.22), (0.47, 1.26)] + rounded([(0.45, 1.30), (0.30, 1.37), (0.12, 1.41), (0, 1.42)]))
    s.ball((x, y, z + 1.49 * r), 0.11 * r, n=3)
    for q, h, n in ((0.955, 0.90, 44), (0.86, 1.045, 40), (0.70, 1.175, 34)):
        for i in range(n):
            a = math.tau * (i + 0.5 * (n % 4 == 0)) / n
            s.ball((x + q * r * math.cos(a), y + q * r * math.sin(a), z + h * r), 0.032 * r, n=1)
    way = rounded([(0.62, 0.50, 0.34), (0.90, 0.58, 0.29), (1.12, 0.74, 0.215), (1.28, 0.98, 0.155), (1.40, 1.18, 0.125), (1.53, 1.32, 0.125)])
    s.tube([(x + a * r, y - 0.05 * r, z + h * r) for a, h, _ in way], [q * r for *_, q in way], 32)
    (a0, h0, _), (a1, h1, q) = way[-2], way[-1]
    s.use(hue("#120d1e", worn=0, vary=0)).tube([(x + a0 * r, y - 0.05 * r, z + h0 * r), (x + (a1 + 0.004) * r, y - 0.05 * r, z + (h1 + 0.004) * r)], 0.72 * q * r, 28)
    s.use(glaze(colour))
    for sx in (-1, 1):
        s.ball((x + sx * 0.70 * r, y, z + 1.17 * r), 0.115 * r, (0.8, 0.8, 1.1), 2)
    s.use(wood(0)).tube([(x + 0.70 * r * math.cos(t), y, z + (1.18 + 0.74 * math.sin(t)) * r) for t in np.linspace(0, math.pi, 25)], 0.062 * r, 12)


def cup(s, at, r, colour, full=True):
    x, y, z = at
    s.use(glaze(colour)).lathe([(0.45 * r, 0), (0.52 * r, 0.06 * r), (0.88 * r, 0.55 * r), (1.0 * r, 1.3 * r), (0.90 * r, 1.3 * r), (0.76 * r, 0.6 * r), (0, 0.25 * r)], 40, at, close=False)
    if full:
        s.use(hue("#8a8a3e", second="#a8a050", rough=0.12, worn=0, vary=0)).lathe([(0.90 * r, 1.10 * r), (0, 1.10 * r)], 40, at, close=False)


def by_the_lamp(e, x, y, power=4.5):
    """The room is dim; its one lamp stands off there, to the right."""
    a, b, c = e.at(x, y)
    burn((a, b - 0.35, c), power, 0.10)
    moonlight(way=(0.30, 0.35, -0.86), strong=0.7, sky_strong=0.42)
