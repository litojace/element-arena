"""Everything soft in the Heights: plump pillows, tufted pillow roofs."""
import math

from kit import TAU, Shape, hue
from things import gold

from . import palette as P

CLOTHS = (P.ROSE, P.MINT, P.BUTTER, P.SKY, P.LILAC)


def paler(col, much=0.28):
    """The same colour with some white in it."""
    return "#" + "".join(f"{round(c + (255 - c) * much):02x}" for c in (int(col[i:i + 2], 16) for i in (1, 3, 5)))


def cloth(col):
    return hue(col, second=paler(col), mottle=0.08, grain=30, bump=0.10, rough=0.95, worn=0.18, vary=0.02)


def pillow(s, at, wide, deep, thick, col, turn=(0, 0, 0)):
    """A pillow lying at `at` (its middle): full in the middle, drawn out to
    four corners with a tassel, a cord round its seam."""
    s.move(at, turn)
    n = 14
    us = [math.sin((i / n * 2 - 1) * math.pi / 2) for i in range(n + 1)]
    fold = lambda u, v: thick / 2 * ((1 - u ** 4) * (1 - v ** 4)) ** 0.48 * (1 - 0.10 * math.exp(-(u * u + v * v) * 9))
    point = lambda u, v, up: (u * wide / 2 * (1 - 0.09 * (1 - v * v) * abs(u)), v * deep / 2 * (1 - 0.09 * (1 - u * u) * abs(v)), up * fold(u, v))
    s.use(cloth(col))
    s.sheet([[point(u, v, 1) for u in us] for v in us])
    s.sheet([[point(u, v, -1) for u in us] for v in us[::-1]])
    s.use(gold())
    ring = [point(u, -1, 0) for u in us] + [point(1, v, 0) for v in us] + [point(u, 1, 0) for u in us[::-1]] + [point(-1, v, 0) for v in us[::-1]]
    s.tube(ring, 0.011 + 0.01 * thick, 6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.ball((sx * wide / 2, sy * deep / 2, 0), 0.026 + 0.02 * thick, (1.15, 1.15, 0.9), 2)
    s.ball((0, 0, thick * 0.455), 0.022, (1, 1, 0.6), 2)
    s.move()


def pillow_heap(seed):
    s = Shape("pillows", seed)
    c = [CLOTHS[(seed + i) % 5] for i in range(3)]
    pillow(s, (-0.24, 0.02, 0.13), 0.46, 0.38, 0.27, c[0], (0.05, -0.10, 0.15))
    pillow(s, (0.24, -0.02, 0.13), 0.46, 0.38, 0.27, c[1], (0.05, 0.10, -0.2))
    pillow(s, (0.0, 0.03, 0.37), 0.46, 0.36, 0.27, c[2], (0.06, 0.05, 0.10))
    return s.mesh()


def pillow_roof(s, z, r, h, col, spots=None, tufts=10):
    """A round roof like a cushion: gathered to a gold button on top, a
    tasselled cord round its eaves."""
    rows, n = 11, 60
    grid = []
    for j in range(rows):
        t = j / (rows - 1)
        a = t * math.pi / 2
        ring = []
        for i in range(n):
            q = i * TAU / n
            puff = abs(math.cos(q * tufts / 2)) ** 0.7
            k = r * math.cos(a) ** 0.72 * (1 - 0.055 * (1 - puff) * math.sin(a * 1.4 + 0.5))
            up = h * math.sin(a) ** 0.95 * (1 - 0.05 * (1 - puff)) - (0.16 * h * math.exp(-((math.cos(a) / 0.16) ** 2)))
            ring.append((k * math.cos(q), k * math.sin(q), z + up))
        grid.append(ring + ring[:1])
    s.use(cloth(col)).sheet(grid)
    s.lathe([(r * 0.70, z - 0.05), (r * 0.94, z - 0.035), (r, z)], n, close=False)
    s.use(gold()).tube([(r * 1.004 * math.cos(i * TAU / 40), r * 1.004 * math.sin(i * TAU / 40), z + 0.002) for i in range(41)], 0.014, 7)
    s.ball((0, 0, z + h * 0.86), 0.040, (1, 1, 0.7), 2)
    for i in range(4):
        a = TAU * (i + 0.5) / 4
        x, y = r * 1.03 * math.cos(a), r * 1.03 * math.sin(a)
        s.ball((x, y, z - 0.01), 0.028, n=2)
        s.lathe([(0.012, 0), (0.024, -0.03), (0.032, -0.085)], 8, (x, y, z - 0.03))
    for i in range(tufts):  # the cords that gather it
        a = (i + 0.5) * TAU / tufts
        k = lambda t: r * math.cos(t) ** 0.72 * (1 - 0.055 * math.sin(t * 1.4 + 0.5)) + 0.002
        s.tube([(k(t) * math.cos(a), k(t) * math.sin(a), z + h * math.sin(t) ** 0.95 * 0.95 - 0.16 * h * math.exp(-((math.cos(t) / 0.16) ** 2))) for t in [m / 9 * 1.42 for m in range(10)]], 0.0055, 5)
    if spots:
        s.use(hue(spots, worn=0, vary=0))
        for j, t in enumerate((0.35, 0.72, 1.05)):
            for i in range(13 - 3 * j):
                a = (i + 0.5 * (j % 2)) * TAU / (13 - 3 * j)
                k = r * math.cos(t) ** 0.72 * 0.985
                s.ball((k * math.cos(a), k * math.sin(a), z + h * math.sin(t) ** 0.95 * 0.985), 0.026, (1, 1, 0.75), 1)
