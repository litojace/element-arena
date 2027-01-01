"""What Lumiwick brought along: a striped tent, a kettle over the fire, a pack,
marshmallows with their sticks, and pennants on a string."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

FOOT = plan.SHELF["low"] + 4


def tent():
    t = plan.TENT
    x, y, half, high, deep = t["x"], t["y"], t["half"], t["high"], t["deep"]
    s = Built("tent")
    def spot(side, down, back):
        """On a slope: 0 at the ridge to 1 at the ground; 0 at the door to 1 at its back."""
        sag = 7 * math.sin(math.pi * down) + 5 * math.sin(math.pi * back) * (1 - down)
        return at(x + side * half * down, y - deep * back * 0.65, FOOT + high * (1 - down) - sag)
    stripes = 7
    for side in (-1, 1):
        for k in range(stripes):
            s.use(P.canvas(k % 2))
            grid = [[spot(side, d, (k + b / 4) / stripes) for b in range(5)] for d in np.linspace(0, 1, 15)]
            s.sheet(grid if side < 0 else [row[::-1] for row in grid])
            s.sheet([row[::-1] for row in grid] if side < 0 else grid)
    # Inside it is dark; the two flaps of its door are folded back.
    s.use(P.canvas(2)).face([(x - half * 0.97, y - 16, FOOT), (x + half * 0.97, y - 16, FOOT), (x, y - 16, FOOT + high * 0.95)])
    for side in (-1, 1):
        edge = [(x + side * half * d, y + 1, FOOT + high * (1 - d) - 7 * math.sin(math.pi * d)) for d in np.linspace(0.02, 1, 13)]
        inner = [(x + side * half * (0.05 + 0.52 * d ** 1.5), y + 5 + 5 * math.sin(7 * d), FOOT + high * (1 - d) * 0.97) for d in np.linspace(0.02, 1, 13)]
        rows = [[at(*[p + (q - p) * u for p, q in zip(a, b)]) for u in np.linspace(0, 1, 6)] for a, b in zip(edge, inner)]
        s.use(P.canvas(0)).sheet(rows if side < 0 else [r[::-1] for r in rows])
        s.use(P.canvas(1)).tube([at(px, py + 2, up) for px, py, up in inner], 0.045, 8)
    s.use(P.wood(True))
    s.rod([(x, y + 1, FOOT - 4), (x, y + 1, FOOT + high + 16)], 4, 10)
    s.rod([(x, y - deep * 0.65, FOOT - 4), (x, y - deep * 0.65, FOOT + high + 14)], 4, 10)
    s.use(P.rope())
    for side in (-1, 1):
        peg = (x + side * (half + 46), y + 14, FOOT - 2)
        s.rod([(x, y + 1, FOOT + high + 8), peg], 1.4, 6)
        s.use(P.wood()).rod([(peg[0] - side * 5, peg[1], FOOT - 6), (peg[0] + side * 4, peg[1], FOOT + 13)], 3, 7)
        s.use(P.rope())
    s.done()


def kettle(x, y):
    """Three poles, a hook, a round copper kettle over coals in a ring of stones."""
    s = Built("fire")
    for k in range(11):
        a = 2 * math.pi * k / 11
        s.use(P.stone()).ball(at(x + 50 * math.cos(a), y + 50 * 0.65 * math.sin(a), FOOT + 7), 0.135 + 0.02 * math.sin(5 * k), n=3, rough=0.12)
    s.use(P.coal()).round(x, y, [(40, FOOT - 2), (34, FOOT + 5), (10, FOOT + 9)], n=20)
    for a in (0.5, 1.7, 2.8):
        c, d = 32 * math.cos(a), 32 * 0.65 * math.sin(a)
        s.use(P.bark()).rod([(x - c, y - d, FOOT + 8), (x + c, y + d, FOOT + 13)], 6, 9)
    s.done()
    s = Built("kettle")
    top = FOOT + 148
    s.use(P.wood())
    for a in (math.pi * 0.5 + 0.55, math.pi * 1.25, math.pi * 1.9):
        c, d = math.cos(a), 0.65 * math.sin(a)
        s.rod([(x + 78 * c, y + 78 * d, FOOT - 4), (x - 7 * c, y - 7 * d, top + 13)], 4.4, 9)
    s.use(P.rope())
    for k in range(3):
        s.ring(x, y, top - 5 + 3 * k, 8, 1.8, 14)
    s.use(P.iron()).rod([(x, y, top - 4), (x, y, FOOT + 94)], 1.8, 7)
    low = FOOT + 34
    s.use(P.copper()).round(x, y, [(15, low), (27, low + 5), (32, low + 17), (28, low + 30), (17, low + 38), (12, low + 40), (12, low + 42), (15, low + 43), (8, low + 48)], n=32)
    s.ball(at(x, y, low + 51), 0.05, n=3)
    s.rod([(x - 26, y + 3, low + 14), (x - 42, y + 5, low + 24), (x - 48, y + 6, low + 36)], 5, 9)
    s.use(P.iron()).rod([(x + 27 * math.cos(t), y, low + 31 + 29 * math.sin(t)) for t in np.linspace(0, math.pi, 15)], 2.2, 7)
    s.done()


def pack(x, y):
    """A full backpack leaning on nothing but its own weight, a bedroll on top."""
    s = Built("pack")
    def body(wide, deep, low, high, mx, my):
        rows = []
        for t in np.linspace(0, 1, 15):
            k = (math.sin(math.pi * min(1, t * 1.15 + 0.14) ** 0.8) * 0.28 + 0.72) * min(1, 6 * t + 0.35, 5 * (1 - t) + 0.45)
            rows.append([at(mx + wide * k * np.sign(math.cos(a)) * abs(math.cos(a)) ** 0.6, my + deep * k * np.sign(math.sin(a)) * abs(math.sin(a)) ** 0.6, low + (high - low) * t) for a in np.linspace(0, -2 * math.pi, 41)])
        s.sheet([r[::-1] for r in rows])
    s.use(P.cloth(0))
    body(42, 20, FOOT - 2, FOOT + 88, x, y)
    body(27, 9, FOOT + 4, FOOT + 42, x, y + 18)
    for mx in (-20, 20):
        s.use(P.cloth(2)).rod([(x + mx, y + 20, FOOT + 48), (x + mx, y + 19, FOOT + 76), (x + mx, y + 8, FOOT + 89)], 3, 7)
        s.use(P.copper()).ball(at(x + mx, y + 23, FOOT + 54), 0.05, n=2)
    s.use(P.cloth(1)).rod([(x - 54, y, FOOT + 101), (x + 54, y, FOOT + 101)], 16, 20)
    for mx in (-54, 54):
        for r in (15, 10, 5):
            s.use(P.cloth(1 if r != 10 else 2)).ball(at(x + mx, y, FOOT + 101), r / 100, n=3)
    s.use(P.cloth(2))
    for mx in (-30, 30):
        s.tube([at(x + mx, y + 16.8 * 0.65 * math.cos(t), FOOT + 101 + 16.8 * 0.76 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 19)], 0.025, 6)
    s.done()


def sweets(x, y):
    """A crate with a bowl of marshmallows, and two on sticks beside it."""
    s = Built("sweets")
    s.use(P.wood())
    for k in range(3):
        s.block(x - 40, x + 40, y - 24, y + 24, FOOT - 2 + 16 * k, FOOT + 12 + 16 * k, 0.02)
    s.use(P.wood(True)).block(x - 44, x + 44, y - 27, y + 27, FOOT + 46, FOOT + 52, 0.02)
    up = FOOT + 52
    s.use(P.copper()).round(x - 4, y, [(14, up), (25, up + 9), (29, up + 20), (27, up + 20), (20, up + 10)], n=28)
    s.use(P.sweet())
    for k in range(13):
        a, r = k * 2.4, 5.5 * math.sqrt(k)
        mx, my, h = x - 4 + r * math.cos(a), y + 0.65 * r * math.sin(a), up + 24 - 0.35 * r + 2 * (k % 3)
        s.round(mx, my, [(6.5, h - 6), (8, h - 4), (8, h + 4), (6.5, h + 6)], n=14)
    for dx, lean in ((60, 14), (70, 30)):
        s.use(P.wood(True)).rod([(x + dx - 6, y + 8, FOOT - 6), (x + dx + lean, y + 2, FOOT + 94)], 2.2, 7)
        h, mx, my = FOOT + 88, x + dx + lean - 1, y + 2
        s.use(P.sweet()).round(mx, my, [(7, h), (9, h + 2), (9, h + 14), (7, h + 16)], n=16)
    s.done()


def lamp(x, y):
    """A storm lantern, out: it is day on the rim."""
    s = Built("lamp")
    s.use(P.iron()).round(x, y, [(17, FOOT - 2), (19, FOOT + 3), (17, FOOT + 9), (11, FOOT + 12)], n=24)
    s.use(P.canvas(0)).round(x, y, [(11, FOOT + 12), (16, FOOT + 24), (14, FOOT + 36), (10, FOOT + 41)], n=24)
    s.use(P.iron()).round(x, y, [(15, FOOT + 41), (13, FOOT + 47), (6, FOOT + 53), (5, FOOT + 57)], n=24)
    for a in (0.6, 2.2, 3.8, 5.4):
        c, d = math.cos(a), 0.65 * math.sin(a)
        s.rod([(x + 17 * c, y + 17 * d, FOOT + 6), (x + 18 * c, y + 18 * d, FOOT + 26), (x + 14 * c, y + 14 * d, FOOT + 43)], 1.5, 6)
    s.rod([(x + 17 * math.cos(t), y, FOOT + 46 + 27 * math.sin(t)) for t in np.linspace(0, math.pi, 13)], 1.5, 6)
    s.done()


def pennants():
    s = Built("pennants")
    for x, y in plan.POLES:
        s.use(P.wood()).rod([(x, y, FOOT - 6), (x, y, FOOT + plan.POLE)], 4.5, 10)
        s.use(P.copper()).ball(at(x, y, FOOT + plan.POLE + 5), 0.075, n=3)
    for (ax, ay), (bx, by) in zip(plan.POLES, plan.POLES[1:]):
        hang = lambda t: (ax + (bx - ax) * t, ay + (by - ay) * t, FOOT + plan.POLE - 7 - 190 * t * (1 - t))
        s.use(P.rope()).rod([hang(t) for t in np.linspace(0, 1, 33)], 1.5, 6)
        many = round((bx - ax) / 47)
        for k in range(many):
            a, b = hang((k + 0.18) / many), hang((k + 0.82) / many)
            mid = (a[0] + b[0]) / 2 + 2 * math.sin(3 * k), a[1] + 3, min(a[2], b[2]) - 33
            s.use(P.canvas(k % 2)).face([a, mid, b])
            s.face([(a[0], a[1] - 0.4, a[2]), (b[0], b[1] - 0.4, b[2]), (mid[0], mid[1] - 0.4, mid[2])])
    s.done()


def build():
    tent()
    kettle(*plan.KETTLE)
    pack(*plan.PACK)
    sweets(*plan.SWEETS)
    lamp(*plan.LAMP)
    pennants()
