"""What stands on the floor: skis, a basket of logs, a side table with a
lantern, the armchair with its cat, a ball of wool. All in drawing units, as
large as they show where they stand."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from curves import through
from kinds import LAMP, THING
from kit import TAU, Shape
from mathutils import Euler, Matrix, Vector
from outlines import heart
from pictures import places
from room import FOCAL, HORIZON, WALL, floor, up

from . import palette as P
from .on_the_wall import FLAME_UP, lantern

LANTERN = places("cabin")["lanterns"][1]
BASKET, TABLE, CHAIR, YARN = (-76.0, 492.0), (1520.0, 486.0), (1676.0, 492.0), (1820.0, 500.0)
SEAT = 62.0
CUSHION = (-13, 9, SEAT + 29)


def _unit(place):
    return floor(*place)[1] / FOCAL


def _stand(s, place, turn=0.0, index=THING):
    kit.stand(s.mesh(), (*floor(*place), 0), _unit(place), turn, index=index)


def skis():
    """Leaning on the wall, their poles beside them."""
    foot, top = 474.0, 118.0
    for k, u in enumerate((66.0, 98.0)):
        x, y = floor(u, foot)
        s = Shape("ski", k)
        unit = y / FOCAL
        high, back = up(top), WALL - 0.12 - y
        long = math.hypot(high, back) / unit
        s.m = Matrix.Translation(Vector((x, y, 0.01))) @ Matrix.Rotation(-math.atan2(back, high), 4, "X") @ Matrix.Rotation(0.030 * (2 * k - 1), 4, "Y") @ Matrix.Scale(unit, 4)
        half = lambda t: 7.4 - 1.4 * math.sin(math.pi * min(1, t / 0.92)) if t < 0.93 else 7.4 * math.sqrt(max(0.0, 1 - ((t - 0.93) / 0.07) ** 2))
        curl = lambda t: -20 * max(0, (t - 0.88) / 0.12) ** 2
        ts = np.concatenate([np.linspace(0, 0.88, 14), np.linspace(0.89, 1, 18)])
        for y0, side in ((-1.6, -1), (1.6, 1)):
            s.use(P.plain("#c9303f", second="#b02434", worn=0.35)).sheet([[(q * half(t), y0 + curl(t), long * t) for q in np.linspace(-1, 1, 5)] for t in ts][::-side])
        for side in (-1, 1):
            s.tube([(side * half(t), curl(t), long * t) for t in ts], 1.5, 6)
        s.use(P.plain(P.CREAM, worn=0.3)).sheet([[(q * half(t) * 0.45, -2.6 + curl(t), long * t) for q in (-1, 1)] for t in np.linspace(0.62, 0.86, 9)][::1], both=True)
        s.use(P.leather()).box((0, -5, long * 0.42), (17, 7, 15), 2)
        s.use(P.brass()).box((0, -9, long * 0.42), (6, 2, 5), 0.6)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        s = Shape("ski-pole", k)
        lean = 0.05 * (1 if k else -1)
        x += 26 * unit * (1 if k else -1)
        s.m = Matrix.Translation(Vector((x, y, 0.01))) @ Matrix.Rotation(-math.atan2(back, high * 0.74), 4, "X") @ Matrix.Rotation(-lean, 4, "Y") @ Matrix.Scale(unit, 4)
        s.use(P.cut_end()).tube([(0, 0, 0), (0, 0, long * 0.74)], 1.7, 9)
        s.use(P.leather()).tube([(0, 0, long * 0.74 - 26), (0, 0, long * 0.74 + 2)], 2.8, 10)
        s.tube([(9.5 * math.cos(a), 9.5 * math.sin(a), 19) for a in np.linspace(0, TAU, 25)], 1.1, 7)
        for a in (0.4, 0.4 + TAU / 4):
            s.tube([(-9.5 * math.cos(a), -9.5 * math.sin(a), 19), (9.5 * math.cos(a), 9.5 * math.sin(a), 19)], 0.8, 6)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def basket():
    s = Shape("basket", 3)
    ring = lambda z: (1.0 + 0.20 * z / 46, z)
    wide, deep = 58.0, 34.0
    n = 44
    for j in range(12):  # woven: every row over and under the stakes in turn
        k, z = ring(2 + 4 * j)
        s.use(P.wicker(j)).tube([((wide * k + 1.7 * (1 if (i + j) % 2 else -1)) * math.cos(i * TAU / n), (deep * k + 1.7 * (1 if (i + j) % 2 else -1)) * math.sin(i * TAU / n), z) for i in range(n + 1)], 2.3, 7)
    s.use(P.wicker(1)).lathe([(0.94, 0), (1.12, 44)], 40, close=False)  # its lining
    s.v[-80:] = [Vector((p.x * wide, p.y * deep, p.z)) for p in s.v[-80:]]
    k = ring(49)[0]
    for way in (0, math.pi):
        s.use(P.wicker(2)).tube([(wide * k * math.cos(a), deep * k * math.sin(a), 49 + 1.6 * math.sin(a * 16 + way)) for a in np.linspace(0, TAU, 97)], 2.4, 7)
    for side in (-1, 1):
        s.tube([(side * wide * k + side * 3 * math.sin(a), 13 * math.cos(a), 49 + 15 * math.sin(a)) for a in np.linspace(0, math.pi, 16)], 2.6, 8)
    for x, y, z, r, tilt in ((-30, -8, 42, 12, 0.06), (0, -12, 44, 13, -0.05), (30, -8, 42, 12, 0.04), (-16, 4, 60, 12, -0.08), (15, 2, 61, 12.5, 0.07)):
        a, b = Vector((x, y - 24, z)), Vector((x + 40 * tilt, y + 26, z + 2))
        s.use(P.bark()).tube([a, b], r, 18)
        s.use(P.cut_end()).tube([a, a + Vector((0, -0.9, 0))], r - 1.8, 18)
        s.use(P.log(1))
        for q in (0.35, 0.65):
            s.tube([(x + (r - 1.8) * q * math.cos(t), y - 25.1, z + (r - 1.8) * q * math.sin(t)) for t in np.linspace(0, TAU, 22)], 0.5, 5)
    _stand(s, BASKET)


def side_table():
    s = Shape("side-table", 4)
    top = 56.0
    s.use(P.cut_end()).lathe([(40, top - 7), (42, top - 5), (42, top - 1.5), (40.5, top), (0.1, top)], 48)
    s.use(P.dark())
    for a in (-2.45, -0.70, 1.57):
        s.tube([(22 * math.cos(a), 22 * math.sin(a), top - 6), (33 * math.cos(a), 33 * math.sin(a), 0)], [4.2, 3.2], 12)
    s.lathe([(27, top - 13), (27, top - 6.5)], 40)
    _stand(s, TABLE)
    s = Shape("books", 5)
    for k, (w, d, turn, colour) in enumerate(((38, 27, 0.10, P.HOT), (33, 24, -0.08, P.GREEN))):
        s.move((-17, 2, top + 5 + 9 * k), (0, 0, turn))
        s.use(P.plain(P.CREAM, worn=0)).box((0.8, 0, 0), (w - 2, d - 2, 6), 0.5)
        s.use(P.plain(colour, worn=0.3))
        for z in (-3.6, 3.6):
            s.box((0, 0, z), (w, d, 1.5), 0.5)
        s.box((0, -d / 2 + 0.6, 0), (w, 1.4, 7.6), 0.4)
    _stand(s, TABLE)
    unit = _unit(TABLE)
    s = Shape("table-lantern", 6).move((LANTERN["x"] - TABLE[0] + 18, -4, top), (0, 0, 0.2), 0.86)
    lantern(s)
    kit.stand(s.mesh(), (*floor(*TABLE), 0), unit, index=LAMP)
    shown = HORIZON + (TABLE[1] - HORIZON) - (top + 0.86 * FLAME_UP)
    assert abs(shown - LANTERN["y"]) < 4, f"the table lantern's flame starts at row {shown:.0f} (cabin.json, lanterns)"


def _pillow(s, at, w, d, h, turn=(0, 0, 0)):
    """A stuffed cushion, square with soft corners."""
    keep = s.m.copy()
    s.m = keep @ Matrix.LocRotScale(Vector(at), Euler(turn), Vector((1, 1, 1)))
    power = lambda v, p: math.copysign(abs(v) ** p, v)
    rows = []
    for b in np.linspace(-math.pi / 2 + 0.02, math.pi / 2 - 0.02, 18):
        r = power(math.cos(b), 0.42)
        rows.append([(w / 2 * r * power(math.cos(a), 0.45), d / 2 * r * power(math.sin(a), 0.45), h / 2 * power(math.sin(b), 0.9)) for a in np.linspace(0, TAU, 49)])
    s.sheet(rows)
    s.m = keep


def armchair():
    s = Shape("armchair", 7)
    s.use(P.dark())
    for x in (-68, 68):
        for y in (-44, 44):
            s.lathe([(5, 0), (7, 15)], 14, at=(x, y, 0))
    s.use(P.leather()).box((0, 0, 29), (150, 97, 32), 6)
    for side in (-1, 1):  # the arms, rolled at the top and in front
        s.box((side * 72, 0, 50), (24, 104, 72), 5)
        s.tube([(side * 72, -57, 88), (side * 72, -54, 88), (side * 72, 50, 88)], [14, 17, 17], 26)
        s.use(P.brass())
        for k in range(8):
            a = k * TAU / 8
            s.ball((side * 72 + 11 * math.cos(a), -57, 88 + 11 * math.sin(a)), 1.5, n=2)
        s.use(P.leather())
    back = [(-62, 40), (62, 40), (64, 130)] + [(64 * math.cos(a), 130 + 36 * math.sin(a)) for a in np.linspace(0.2, math.pi - 0.2, 14)] + [(-64, 130)]
    s.m = Matrix.Translation(Vector((0, 40, 0))) @ Matrix.Rotation(-0.10, 4, "X")
    s.slab(back, -8, 16)
    s.tube([(x, -4, z) for x, z in back[1:]] + [(-62, -4, 40)], 7.5, 14)
    _pillow(s, (0, -8, 104), 116, 24, 104)
    s.use(P.brass())
    for x, z in ((-28, 118), (0, 118), (28, 118), (-14, 94), (14, 94)):
        s.ball((x, -20.0, z), 2.4, (1, 0.6, 1), 2)
    s.move()
    s.use(P.leather())
    _pillow(s, (0, -8, SEAT - 10), 116, 100, 26)
    _stand(s, CHAIR)
    s = Shape("chair-cushion", 8)
    s.use(P.wool(P.CREAM, "#e6d4b2"))
    _pillow(s, CUSHION, 56, 15, 54, (-0.30, 0.10, 0.06))
    s.m = Matrix.LocRotScale(Vector(CUSHION), Euler((-0.30, 0.10, 0.06)), Vector((1, 1, 1)))
    s.use(P.wool(P.GOLD)).slab(heart(12, 0, 5), -9.6, -6)
    _stand(s, CHAIR)
    blanket()


def blanket():
    """Folded over the right arm: down its outside, over the roll, down the
    inside to the seat."""
    s = Shape("blanket", 9)
    r = 19.5
    line = [(72 + r, 62), (72 + r, 75), (72 + r, 88)] + [(72 + r * math.cos(a), 88 + r * math.sin(a)) for a in np.linspace(0.2, math.pi - 0.2, 12)] + [(72 - r, 88), (72 - r + 2, SEAT + 6)]
    ys = np.linspace(-46, 18, 26)
    stripe = {4: P.GOLD, 5: P.GOLD, 9: P.HOT}
    for j in range(len(ys) - 1):
        k = min(j, len(ys) - 2 - j)
        s.use(P.wool(stripe.get(k, P.CREAM)))
        bump = lambda y, i: 1.1 * math.sin(y * 0.35 + i * 0.4)
        s.sheet([[(x + (0.5 if x > 72 else -0.5) * bump(y, i), y, z + 0.4 * bump(y, i)) for i, (x, z) in enumerate(line)] for y in (ys[j], ys[j + 1])], both=True)
    s.use(P.wool(P.CREAM))
    for y in np.linspace(-45, 17, 15):
        s.tube([(72 + r, y, 63), (72 + r + 0.5, y + 0.6, 52)], [1.3, 0.8], 6)
    s.tube([(x, -46, z) for x, z in line], 1.8, 8)
    _stand(s, CHAIR)


def cat():
    """Asleep on the seat, curled up: her chin on her paws, her tail round in
    front of them."""
    s = Shape("cat", 10)
    base = SEAT + 3.5
    ginger, deep, cream = P.fur("#e8944a", "#d67f38"), P.fur("#b9602a"), P.fur("#f8e3c2")
    at = Vector((27, -16, base))
    s.use(ginger).ball(at + Vector((6, 4, 16)), 1, (34, 22, 17), 5)
    s.ball(at + Vector((24, 2, 14)), 1, (18, 19, 15), 4)
    for t in (-0.34, 0.0, 0.34, 0.66):  # stripes over her back
        x = 8 + 30 * t
        half = math.sqrt(max(0, 1 - ((x - 6) / 34) ** 2))
        s.use(deep).tube([at + Vector((x + 1.5 * math.cos(a), 4 + 22 * half * math.cos(a) * 1.005, 16 + 17 * half * math.sin(a) * 1.005)) for a in np.linspace(1.0, 2.75, 14)], [0.4] + [1.9] * 12 + [0.4], 7)
    head = at + Vector((-24, -10, 13))
    s.use(ginger).ball(head, 1, (15, 13.5, 12.5), 5)
    for side, x in ((-1, -9), (1, 7)):
        s.tube([head + Vector((x, 1, 8)), head + Vector((x + side * 2.5, 0, 19))], [6, 0.6], 12)
        s.use(P.fur("#eaa79a")).tube([head + Vector((x, -2.8, 9)), head + Vector((x + side * 2.1, -2.0, 15.5))], [3.4, 0.4], 10).use(ginger)
    s.use(cream).ball(head + Vector((-1, -9.5, -4)), 1, (7.5, 6, 5), 4)
    s.use(P.plain("#d9716c", worn=0)).ball(head + Vector((-1, -15.2, -1.6)), 1.5, (1.2, 0.7, 0.9), 3)
    s.use(P.soot())
    for x in (-7.5, 5.5):  # shut eyes, content
        s.tube([head + Vector((x + 3.3 * math.cos(a), -12.6 + 0.10 * x * x * 0.1, 3.2 + 2.4 * math.sin(a))) for a in np.linspace(math.pi, TAU, 9)], 0.62, 6)
    s.use(deep)
    for x in (-4.5, -1, 2.5):
        s.tube([head + Vector((x, -9.0, 9.0)), head + Vector((x, -5.0, 11.8))], [0.9, 0.5], 6)
    s.use(cream)
    for x in (-32, -17):
        s.ball(at + Vector((x, -22, 3.5)), 1, (6.5, 6, 4), 3)
    tail = [at + Vector(p) for p in ((40, -4, 7), (42, -16, 6), (30, -23, 5.5), (14, -26, 5.5), (0, -27, 5.5), (-9, -28, 6))]
    path = through([tuple(p) for p in tail], 6)
    s.use(ginger).tube(path, [5.6 - 0.7 * i / len(path) for i in range(len(path))], 14)
    s.use(cream).ball(path[-1], 5.1, (1.3, 1, 1), 3)
    for i in (9, 15, 21):
        s.use(deep).tube([path[i], path[i + 1]], 5.6, 14)
    _stand(s, CHAIR)


def yarn():
    s = Shape("yarn", 11)
    wool = P.wool("#e9b649", "#d49d33")
    r = 15.0
    s.use(wool).ball((0, 0, r), r - 0.8, n=4)
    for k in range(26):
        turn = Matrix.Rotation(s.rnd.uniform(0, TAU), 3, "Z") @ Matrix.Rotation(s.rnd.uniform(0.2, 1.4), 3, "X")
        off = s.rnd.uniform(-0.45, 0.45) * r
        q = math.sqrt(r * r - off * off)
        s.tube([turn @ Vector((q * math.cos(a), q * math.sin(a), off)) + Vector((0, 0, r)) for a in np.linspace(0, TAU, 33)], 0.95, 6)
    s.tube([(12, -8, 5), (22, -12, 1.2), (36, -8, 1.2), (48, -13, 1.2), (60, -9, 1.2)], 1.0, 7)
    _stand(s, YARN)


def build():
    for part in (skis, basket, side_table, armchair, yarn):
        part()
