"""The campsite's two sides. Left: his snack corner and his ukulele; right: a
bucket of water by the chopping block (the block and its wood: lumber.py)."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

FOOT = plan.SHELF["low"] + 4
CRATE = 52      # how high its lid lies


def marshmallow(s, x, y, up, size=1.0):
    s.use(P.sweet()).round(x, y, [(6 * size, up - 7 * size), (8 * size, up - 5 * size), (8 * size, up + 4 * size), (6 * size, up + 6.5 * size)], n=16)


def sweets(x, y):
    """A crate for a table: a bowl of marshmallows, biscuits, a mug; two sticks
    lean on its edge, and crumbs lie round it."""
    s = Built("sweets")
    for k in range(3):
        s.use(P.wood()).block(x - 42, x + 42, y - 24, y + 24, FOOT - 2 + 16 * k, FOOT + 12 + 16 * k, 0.02)
    s.use(P.wood(True))
    for mx in (-36, 36):
        s.block(x + mx - 5, x + mx + 5, y + 24, y + 27, FOOT - 2, FOOT + 46, 0.01)
    for k in range(3):
        s.block(x - 47, x + 47, y - 28 + 19 * k, y - 11 + 19 * k, FOOT + 46, FOOT + CRATE, 0.015)
    up = FOOT + CRATE
    s.use(P.copper()).round(x - 14, y - 6, [(14, up), (24, up + 9), (28, up + 19), (26, up + 19), (19, up + 10)], n=28)
    for k in range(13):
        a, r = k * 2.4, 5.3 * math.sqrt(k)
        marshmallow(s, x - 14 + r * math.cos(a), y - 6 + 0.65 * r * math.sin(a), up + 24 - 0.35 * r + 2 * (k % 3))
    mug(s, x - 31, y + 16, up)
    for k in range(3):
        s.use(P.snack(k % 2)).block(x + 8 + 2 * k, x + 29 + 2 * k, y + 7, y + 21, up + 4.5 * k, up + 4.5 * k + 3.6, 0.008)
    marshmallow(s, x + 28, y - 12, up + 6)
    for far, past in ((0, 1.34), (13, 1.24)):
        # From the ground over the crate's edge, and a little past it.
        foot, edge = (x + 82 + far, y + 32 + far, FOOT - 3), (x + 49, y + 16 - far, up + 3)
        tip = tuple(p + (q - p) * past for p, q in zip(foot, edge))
        s.use(P.wood(True)).rod([foot, tip], 2.3, 7)
        for t in (0.99, 0.84) if far else (0.99,):
            marshmallow(s, *[p + (q - p) * t for p, q in zip(foot, tip)], size=1.15)
    r = np.random.default_rng(2)
    for k in range(16):
        s.use(P.snack(0 if k % 4 else 1)).ball(at(x + r.uniform(-52, 46), y + r.uniform(33, 50), FOOT + 1), r.uniform(0.012, 0.030), n=2)
    s.use(P.snack()).block(x + 2, x + 19, y + 38, y + 49, FOOT, FOOT + 4, 0.008)
    s.done()


def mug(s, x, y, up):
    s.use(P.tin()).round(x, y, [(9, up), (10, up + 2), (10, up + 18), (11, up + 19.5), (9, up + 19.5), (9, up + 15)], n=24)
    s.use(P.snack(1)).round(x, y, [(9, up + 15), (1, up + 15.4)], n=24)
    s.use(P.tin()).rod([(x + 9 + 7 * math.sin(t), y + 2, up + 10 + 6 * math.cos(t)) for t in np.linspace(0.1, math.pi - 0.1, 11)], 1.4, 6)


def blanket(x, y, half):
    """Thrown over the log's end: it follows the round wood and lies out on the ground."""
    s, r, top = Built("blanket"), 30.5, FOOT + 12 + 25 * 0.76
    def edge(t):
        """Across the log, t from -1 to 1: over its back, straight down, out on the stone."""
        a = abs(t) * 2.2
        if a < 1:
            b = a * math.pi / 2
            px, up = r * math.sin(b), top + r * 0.76 * math.cos(b)
        elif a < 1.7:
            px, up = r + 5 * (a - 1), top - (top - FOOT - 2) * (a - 1) / 0.7
        else:
            px, up = r + 3.5 + 44 * (a - 1.7), FOOT + 2.5
        return math.copysign(px, t), up
    across, along = np.linspace(-1, 1, 89), np.linspace(-1, 1, 45)
    def spot(t, u):
        px, up = edge(t)
        fold = max(0, abs(t) - 0.35)
        return x + px + plan.LEAN * half * u + 3 * fold * math.sin(5 * u + 2 * t), y + half * u * (1 + 0.10 * fold) + 3 * fold * math.sin(5 * t), up + 1.6 * fold * (1 + math.sin(6 * u + 2 * math.copysign(1, t)))
    stripes = ((-1, -0.80, 1), (-0.80, -0.62, 3), (-0.62, 0.62, 0), (0.62, 0.80, 3), (0.80, 1, 1))
    for a, b, tone in stripes:
        rows = [[at(*spot(t, u)) for t in across] for u in np.linspace(b, a, max(3, round(22 * (b - a))))]
        s.use(P.canvas(0) if tone == 3 else P.cloth(tone))
        s.sheet(rows)
    s.use(P.canvas(0))
    for u in (-1, 1):
        s.rod([spot(t, u) for t in across], 1.6, 6)
    for side in (-1, 1):
        for u in along[2::4]:
            px, py, up = spot(side, u)
            s.rod([(px, py, up), (px + side * 9, py + 2 * math.sin(20 * u), FOOT + 1.5)], 1.7, 6)
    s.done()


def ukulele(x, y):
    """It leans back on the log's end, its strings toward us."""
    s = Built("ukulele")
    back = 0.34
    def spot(px, up, out=0.0):
        return x + px + 0.10 * up, y - back * up * 0.65 + out, FOOT + up
    def half(up):
        """How wide its body is that high up: a big round, a waist, a smaller one."""
        low, high = max(0, 1 - ((up - 21) / 21) ** 2) ** 0.5 * 23, max(0, 1 - ((up - 49) / 16) ** 2) ** 0.5 * 17
        return max(low, high, 13.0 * (25 < up < 50))
    ups = np.linspace(0.2, 64.6, 41)
    rim = [(half(u), u) for u in ups] + [(-half(u), u) for u in ups[::-1]]
    near, far = [spot(a, u, 6) for a, u in rim], [spot(a, u, -6) for a, u in rim]
    s.use(P.wood()).solid(near, far)
    s.use(P.wood(True)).face([spot(a * 0.90, 32 + (u - 32) * 0.94, 6.6) for a, u in rim])
    s.use(P.iron()).face([spot(7.5 * math.cos(t), 42 + 7.5 * math.sin(t), 7.2) for t in np.linspace(0, 2 * math.pi, 25)[:-1]])
    s.use(P.cloth(2))
    s.solid([spot(a, u, 9) for a, u in ((-4, 50), (4, 50), (3.4, 104), (-3.4, 104))], [spot(a, u, 3) for a, u in ((-4, 50), (4, 50), (3.4, 104), (-3.4, 104))])
    s.solid([spot(a, u, 8) for a, u in ((-4, 103), (4, 103), (7.5, 121), (-7.5, 121))], [spot(a, u, 2) for a, u in ((-4, 103), (4, 103), (7.5, 121), (-7.5, 121))])
    s.solid([spot(a, u, 9) for a, u in ((-9, 15), (9, 15), (9, 19), (-9, 19))], [spot(a, u, 5) for a, u in ((-9, 15), (9, 15), (9, 19), (-9, 19))])
    s.use(P.sweet())
    for a in (-2.4, -0.8, 0.8, 2.4):
        s.rod([spot(a * 1.3, 17, 10), spot(a, 104, 10)], 0.45, 5)
    for side in (-1, 1):
        for u in (108, 115):
            s.ball(at(*spot(side * 9.5, u, 5)), 0.028, n=2)
    s.done()


def boots(x, y):
    """A pair, set down neatly: a shaft, a round toe, a pale sole."""
    s = Built("boots")
    for side, turn in ((-1, 0.25), (1, -0.05)):
        mx, my = x + side * 15, y + 3 * side
        ahead = (math.sin(turn) * 1.0, math.cos(turn) * 0.65)
        def ring(front, back, wide, up, shift=0.0):
            out = []
            for a in np.linspace(0, 2 * math.pi, 25)[:-1]:
                go = shift + (front if math.sin(a) > 0 else back) * math.sin(a)
                out.append(at(mx + wide * math.cos(a) * math.cos(turn) + go * ahead[0], my - wide * math.cos(a) * math.sin(turn) * 0.65 + go * ahead[1], FOOT + up))
            return out
        def body(rings):
            n = 24
            s.add([p for one in rings for p in one], [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(rings) - 1) for i in range(n)])
        s.use(P.canvas(0))
        body([ring(25, 14, 12, 0), ring(25, 14, 12, 4), ring(22, 12, 10, 4.5)])
        s.use(P.cloth(2))
        body([ring(23, 12, 10.5, 4), ring(23, 12.5, 11, 9), ring(19, 12, 10, 15), ring(11, 11, 9, 20), ring(9, 10, 9, 28), ring(10, 11, 10, 40), ring(8, 9, 8, 40), ring(7, 8, 7, 30), ring(1, 1, 1, 30)])
        s.use(P.cloth(1))
        body([ring(10.6, 11.6, 10.6, 35), ring(11, 12, 11, 41), ring(8.5, 9.5, 8.5, 41.5)])
        for k in range(3):
            up, go = 17 + 5 * k, 15 - 3 * k
            s.rod([(mx + a * math.cos(turn) + go * ahead[0], my + go * ahead[1], FOOT + up + 2) for a in (-6, 0, 6)], 1.0, 5)
    s.done()


def bucket(x, y):
    """Water for the kettle: staves in two iron hoops, a ladle in it."""
    s = Built("bucket")
    n = 14
    for k in range(n):
        a0, a1 = 2 * math.pi * (k + 0.04) / n, 2 * math.pi * (k + 0.96) / n
        s.use(P.wood(k % 3 == 0))
        def spot(a, r, up):
            return x + r * math.cos(a), y + 0.65 * r * math.sin(a), FOOT + up
        out = [[at(*spot(a, r, up)) for a in np.linspace(a0, a1, 4)] for r, up in ((23, -2), (29, 50), (26, 50), (25, 38))]
        s.sheet(out)
    for r, up in ((24.9, 10), (28.4, 40)):
        s.use(P.iron()).ring(x, y, FOOT + up, r, 2.2, 36)
    s.use(P.water()).round(x, y, [(25.5, FOOT + 42), (1, FOOT + 42.4)], n=30)
    s.use(P.copper()).rod([(x + 4, y + 2, FOOT + 42), (x + 17, y - 3, FOOT + 60), (x + 30, y - 8, FOOT + 80), (x + 36, y - 9, FOOT + 80)], 2.0, 7)
    s.use(P.rope()).rod([(x - 28 * math.cos(t), y + 20 * math.sin(t) + 3, FOOT + 46 - 20 * math.sin(t)) for t in np.linspace(0, math.pi, 17)], 1.8, 6)
    s.done()


def build():
    sweets(*plan.SWEETS)
    blanket(*plan.BLANKET)
    ukulele(*plan.UKULELE)
    boots(*plan.BOOTS)
    bucket(*plan.BUCKET)
