"""A glass house's front door in its marble arch, two steps before it, and
what hangs on the wall beside it. In the comic's picture units, as front.py."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue, timber
from promenade.props import gilt, sunburst

from . import flowers, houses
from .stone import polished

X0, X1, HEAD, FOOT = 1510, 1870, 298, 742      # its opening: sides, where its arch springs, its foot
OUT = 0.13                                      # before the wall, clear of its sill
MIDDLE, HALF = (X0 + X1) / 2, (X1 - X0) / 2


def hides(unit):
    return abs(unit - MIDDLE) < HALF + 70


def arch(s, x, z, k, y):
    ring = 44
    for i in range(9):
        a, b = math.pi * (i + 0.03) / 9, math.pi * (i + 0.97) / 9
        turn = lambda r, t: (x(MIDDLE) + r * k * math.cos(t), z(HEAD) + r * k * math.sin(t))
        mid = [a + (b - a) * u / 4 for u in range(5)]
        s.use(polished(i % 3)).slab([turn(HALF, t) for t in mid][::-1] + [turn(HALF + ring, t) for t in mid], y - 0.16, y + 0.05)
    for side in (-1, 1):
        for j in range(4):
            r0, r1 = HEAD + 2 + j * 111, HEAD + (j + 1) * 111 - 1
            s.use(polished((j + 1) % 3)).box((x(MIDDLE + side * (HALF + ring / 2)), y - 0.055, (z(r0) + z(r1)) / 2), (ring * k, 0.21, z(r0) - z(r1)), 0.006)
    s.use(hue("#e6c4a4", second="#f2d8bc", mottle=0.08, worn=0, vary=0)).slab([(x(MIDDLE) + HALF * k * math.cos(t), z(HEAD) + HALF * k * math.sin(t)) for t in [math.pi * i / 32 for i in range(33)]], y - 0.03, y)
    sunburst(s, x(MIDDLE), y - 0.03, z(HEAD) + 0.02, 160 * k)


def leaf_(s, x, z, k, y, cloth, wood):
    tones = [timber(c, d) for c, d in wood]
    def board(u0, u1, r0, r1, out, n, c=0.006):
        s.use(tones[n % len(tones)]).box(((x(u0) + x(u1)) / 2, y - out / 2, (z(r0) + z(r1)) / 2), (x(u1) - x(u0), out, z(r0) - z(r1)), c)
    top, stile, low = HEAD + 14, 52, HEAD + 14 + 44 + 172
    s.use(gilt()).box((x(MIDDLE), y - 0.06, z(HEAD + 7)), (2 * HALF * k + 0.03, 0.12, 14 * k), 0.004)
    board(X0, X0 + stile, top, FOOT, 0.07, 0)
    board(X1 - stile, X1, top, FOOT, 0.07, 1)
    in0, in1 = X0 + stile, X1 - stile
    board(in0, in1, top, top + 44, 0.065, 2)
    board(in0, in1, low, low + 40, 0.065, 0)
    board(in0, in1, FOOT - 54, FOOT, 0.065, 1)
    board(MIDDLE - 7, MIDDLE + 7, low + 40, FOOT - 54, 0.065, 2)
    s.use(hue(cloth, second=cloth, mottle=0.05, glow=0.05, worn=0, vary=0))
    houses.folds(s, (x(in0), y + 0.01), (x(in1), y + 0.01), z(low), z(top + 44), 0.07, 0.012)
    s.use(gilt())
    for r in (top + 46, low - 2):
        s.tube([(x(in0), y - 0.062, z(r)), (x(in1), y - 0.062, z(r))], 0.010, 8)
    for u in (in0 + 2, in1 - 2):
        s.tube([(x(u), y - 0.062, z(top + 46)), (x(u), y - 0.062, z(low - 2))], 0.010, 8)
    for a, b in ((in0, MIDDLE - 7), (MIDDLE + 7, in1)):  # two sunk panels, raised in their middles
        board(a, b, low + 40, FOOT - 54, 0.030, 0)
        board(a + 16, b - 16, low + 56, FOOT - 70, 0.055, 2, 0.014)
    s.use(gilt()).box((x(MIDDLE), y - 0.075, z(FOOT - 27)), ((2 * HALF - 28) * k, 0.02, 40 * k), 0.004)
    for u in (X0 + 24, X1 - 24):
        for r in (FOOT - 39, FOOT - 15):
            s.ball((x(u), y - 0.086, z(r)), 3.4 * k, (1, 0.5, 1), 2)
    s.box((x(X1 - 26), y - 0.075, z(548)), (30 * k, 0.02, 90 * k), 0.006)
    s.tube([(x(X1 - 26), y - 0.08, z(542)), (x(X1 - 26), y - 0.12, z(542))], 6 * k, 12)
    s.ball((x(X1 - 26), y - 0.135, z(542)), 15 * k, (1, 0.8, 1), 3)
    s.use(hue("#4a2f28", worn=0, vary=0)).ball((x(X1 - 26), y - 0.086, z(572)), 4 * k, (1, 0.3, 1.2), 2)


def steps(s, x, z, k, y):
    """Two of them, down onto the pavement; the lower one's foot on row 810."""
    for i, (half, out, high) in enumerate(((255, 0.62, 0.105), (315, 0.95, 0.052))):
        s.use(polished(2 - i)).box((x(MIDDLE), y - out / 2, high / 2), (2 * half * k, out, high), 0.012)


def door(at, k, y, cloth, wood):
    x, z = (lambda u: at(u, 0)[0]), (lambda r: at(0, r)[1])
    s = Shape("door", 7)
    arch(s, x, z, k, y - OUT)
    leaf_(s, x, z, k, y - OUT, cloth, wood)
    steps(s, x, z, k, y)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- on the wall beside it
def trough(s, x, y, z, wide, k):
    """A gilt-lipped wooden box on two brackets; its rim at z."""
    n, deep = 3, 0.26
    for i in range(n):
        half = (wide / 2 - 4 * i) * k
        s.use(timber(("#b57c48", "#a87040", "#bf8851")[i], "#7a5230")).box((x, y - deep / 2, z - (14 + 28 * i) * k), (2 * half, deep - 0.02 * i, 27 * k), 0.006)
    s.use(gilt()).box((x, y - deep / 2, z + 2 * k), ((wide + 12) * k, deep + 0.03, 12 * k), 0.005)
    for side in (-1, 1):
        u = x + side * wide * 0.32 * k
        s.tube([(u, y - 0.18, z - 84 * k), (u, y - 0.15, z - 108 * k), (u, y - 0.04, z - 128 * k), (u, y, z - 132 * k)], [11 * k, 10 * k, 7 * k, 5 * k], 12)
        s.ball((u, y - 0.04, z - 134 * k), 8 * k, n=3)


def flower_box(at, k, y, unit, row, wide):
    s = Shape("window-box", 12)
    x, z = at(unit, row)
    trough(s, x, y, z, wide, k)
    half = wide / 2 * k
    flowers.heap(s, ((x - half * 0.94, x + half * 0.94), (y - 0.26, y - 0.04), (z + 4 * k, z + 74 * k)), 84, 17 * k, leaves=1.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def treasures(at, k, y, unit, row, wide):
    """Trinket's shelf: cut crystals, gilt cups, glazed jars, each polished."""
    s = Shape("treasures", round(unit))
    x, z = at(unit, row)
    trough(s, x, y, z, wide, k)
    ice = ("#a8e6c0", "#f0a8d8", "#a8c8f8", "#ffe08a")
    glaze = ("#9cd4bc", "#b9a6e0", "#f0b0a0")
    n = round(wide / 64)
    for i in range(n):
        u, base, r = x + (-0.5 + (i + 0.5) / n) * wide * k, z + 8 * k, s.rnd.random()
        if i % 3 == 0:
            s.use(hue(ice[(i // 3 + int(unit) // 7) % 4], second="#ffffff", rough=0.08, glow=0.18, mottle=0.12, bump=0.0, worn=0.7, vary=0)).crystal((u, y - 0.13, base), 24 * k, (80 + 24 * r) * k, (0, 0, 0.4 + r), 6)
        elif i % 3 == 1:
            s.use(gilt()).lathe([(a * k, b * k) for a, b in ((18, 0), (18, 4), (5, 12), (5, 26), (16, 40), (24, 62), (27, 78), (24, 77), (14, 46))], 32, (u, y - 0.13, base), close=False)
        else:
            s.use(hue(glaze[(i // 3) % 3], second="#ffffff", rough=0.12, mottle=0.10, bump=0.0, worn=0.3, vary=0)).lathe([(a * k, b * k) for a, b in ((13, 0), (22, 14), (25, 34), (21, 54), (12, 64), (15, 72), (12, 71))], 32, (u, y - 0.13, base), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
