"""What lies round the rug: toys left on the boards at both sides and toward
us, and against the wall past the shelf a play tent and a dollhouse."""
import math

import numpy as np

from . import felt as f
from . import palette as P
from . import toys
from .build import Toy
from .plush import plush
from .shelf import WALL


def tent(x, y, half=120, tall=300):
    """A cloth cone on four poles that cross and are bound at the top."""
    t, cloth = Toy("tent"), P.on_wall("#f3e7d2", "#eadbc2", glow=0.2)
    foot = lambda a: (x + half * math.cos(a), y + half * 0.5 * math.sin(a))
    poles = [math.pi * k for k in (0.14, 0.86, 1.2, 1.8)]
    tie = tall * 0.84
    for a in poles:
        fx, fy = foot(a)
        over = 1.17
        t.use(P.maple()).rod([(fx, fy, 0), (x + (x - fx) * (over - 1) * 0.9, y + (y - fy) * (over - 1), tall)], 4.2, 10)
    sag = lambda u: 1 - 0.05 * math.sin(math.pi * u)
    def side(a0, a1, n=12):
        rows = []
        for u in np.linspace(0, 0.975, 16):
            row = []
            for v in np.linspace(0, 1, n):
                (ax, ay), (bx, by) = foot(a0), foot(a1)
                fx, fy = ax + (bx - ax) * v, ay + (by - ay) * v
                row.append(t.at(x + (fx - x) * (1 - u) * sag(v), y + (fy - y) * (1 - u) * sag(v) + 1.5 * math.sin(v * 9) * (1 - u), 2 + u * (tie - 2)))
            rows.append(row)
        return rows
    # Its back and sides; in front the two flaps, drawn aside from the door.
    t.use(cloth)
    for a0, a1 in ((poles[1], poles[2]), (poles[2], poles[3]), (poles[3], poles[0] + math.tau)):
        t.s.sheet(side(a0, a1), both=True)
    (lx, ly), (rx, ry) = foot(poles[1]), foot(poles[0])
    t.use(P.felt("#6b5a63", bump=0))
    t.s.sheet([[t.at(x + (a - x) * (1 - u), y + (ly - 4 - y) * (1 - u), 2 + u * tie * 0.97) for a in np.linspace(lx + 4, rx - 4, 6)] for u in np.linspace(0, 0.94, 8)])
    for s, fx, fy in ((-1, lx, ly), (1, rx, ry)):
        rows = []
        for u in np.linspace(0, 0.975, 18):
            # Open at the foot, the two meet above the door.
            reach = 0.5 if u > 0.66 else 0.40 + 0.10 * (u / 0.66) ** 2
            rows.append([t.at(x + (fx + (x - fx) * 2 * reach * v - x) * (1 - u), y + (fy - y) * (1 - u) + 2.2 * math.sin(v * 15) * (1 - u), 2 + u * (tie - 2)) for v in np.linspace(0, 1, 16)])
        t.use(cloth).s.sheet(rows if s < 0 else [r[::-1] for r in rows])
        for k in range(5):
            u = 0.13 + 0.15 * k
            t.use(P.felt(P.PAINT[(P.CORAL, P.BUTTER, P.SKY, P.MINT, P.LILAC)[k]][0], bump=0.1))
            t.front("star", x + (fx + (x - fx) * 0.34 - x) * (1 - u), y + (fy - y) * (1 - u) + 4, 2 + u * tie, 9 - k, 1.0)
    t.use(P.paint(P.CORAL)).rod([(x - 13, y + 4, tie + 2), (x, y + 8, tie), (x + 13, y + 4, tie + 2)], 4.0, 10)
    t.stand()


def dollhouse(x, y, half=118, tall=150):
    """Open toward us: two floors of two rooms, a pitched roof and a chimney."""
    t, back = Toy("dollhouse"), y - 50
    wall, trim = P.paint(P.SKY), P.coat("#f6eee0")
    t.use(P.maple()).box(x - half - 8, x + half + 8, back - 3, y + 6, 0, 7, 0.02)
    rooms = ("#f0d9c8", "#dfe8d4", "#e2dbee", "#f3e6c2")
    for k in range(4):
        a = x - half + (k % 2) * half
        u0 = 7 + (k // 2) * tall / 2
        t.use(P.felt(rooms[k], bump=0.05)).box(a, a + half, back, back + 2, u0, u0 + tall / 2, 0.002)
    for a in (x - half, x, x + half):
        t.use(wall if a != x else trim).box(a - 4, a + 4, back, y, 7, 7 + tall, 0.012)
    for u in (7, 7 + tall / 2, 7 + tall):
        t.use(trim).box(x - half - 4, x + half + 4, back, y, u, u + 5, 0.012)
    # The roof: two slopes that reach past the walls, and its gable.
    eave, top = 12 + tall, 12 + tall + 86
    (ax, ay, _), (_, by, _) = t.at(x, y - 3, 0), t.at(x, back, 0)
    gable = [(ax - half / 100, eave / 76), (ax + half / 100, eave / 76), (ax, (top - 6) / 76)]
    t.use(wall).s.slab(gable, ay, by)
    t.use(trim).disc(x, y - 1, eave + 30, 17, 3)
    t.use(P.coat("#fbe3a8", glow=0.1)).disc(x, y, eave + 30, 13, 3)
    t.use(trim).box(x - 1.4, x + 1.4, y - 1, y + 2, eave + 20, eave + 40, 0.002).box(x - 13, x + 13, y - 1, y + 2, eave + 29, eave + 31, 0.002)
    (_, ny, _), (_, fy, _) = t.at(x, y + 7, 0), t.at(x, back - 4, 0)
    for s in (-1, 1):
        ring = [(ax + s * (half + 16) / 100, (eave - 9) / 76), (ax + s * (half + 16) / 100, (eave + 1) / 76), (ax, (top + 7) / 76), (ax, (top - 4) / 76)]
        t.use(P.paint(P.CORAL)).s.slab(ring if s < 0 else ring[::-1], ny, fy)
    t.use(P.paint(P.PEACH)).box(x + half * 0.5, x + half * 0.5 + 20, back + 16, back + 32, eave + 24, top + 8, 0.02)
    # What is in the rooms: a bed, a lamp, a table with two stools, a dresser.
    f1, f2, front = 12, 12 + tall / 2, y - 6
    t.use(P.maple()).box(x - 104, x - 30, front - 24, front, f2, f2 + 10, 0.015).box(x - 104, x - 99, front - 24, front, f2, f2 + 27, 0.012)
    t.use(P.felt(P.PAINT[P.LILAC][0])).box(x - 82, x - 31, front - 23, front + 1, f2 + 9, f2 + 18, 0.03)
    t.use(P.felt("#fbf5ea")).box(x - 98, x - 83, front - 21, front - 2, f2 + 9, f2 + 18, 0.03)
    t.use(P.paint(P.MINT)).box(x + 26, x + 82, front - 20, front - 4, f2, f2 + 34, 0.015)
    for k in range(3):
        t.use(trim).box(x + 30, x + 78, front - 5, front - 3, f2 + 3 + k * 10.5, f2 + 11.5 + k * 10.5, 0.008)
        t.use(P.brass()).ball(x + 54, front - 2, f2 + 7 + k * 10.5, 2)
    t.use(P.maple()).turned([(13, 0), (12, 2), (3, 4), (3, 19), (24, 21), (24, 24)], x - 62, front - 12, f1)
    for a in (-96, -28):
        t.use(P.paint(P.CORAL)).turned([(8, 0), (6.5, 12), (9.5, 13), (9.5, 16)], x + a, front - 8, f1, 20)
    t.use(P.brass()).turned([(10, 0), (2, 3), (2, 40), (0.5, 41)], x + 30, front - 12, f1, 20)
    t.use(P.felt("#fbe3a8", bump=0.05)).turned([(15, 36), (8, 54)], x + 30, front - 12, f1, 24)
    t.use(P.paint(P.BUTTER)).box(x + 56, x + 104, front - 24, front - 6, f1, f1 + 17, 0.04).box(x + 56, x + 104, front - 26, front - 18, f1, f1 + 34, 0.04)
    t.stand()


def boards_left():
    t = Toy("left-toys")
    toys.beach_ball(t, -128, 560, 36)
    toys.bricks(t, -150, 285, 0, (P.BUTTER, P.CORAL, P.SKY), 40)
    toys.car(t, -118, 775, 0, P.SKY, 1.35)
    toys.crayon(t, -210, 420, 0.5, P.LILAC)
    toys.crayon(t, -160, 408, -0.35, P.MINT)
    plush(t, -430, 420, 0, 44, "#c08a55", "#ecd3a8")
    toys.stack(t, -350, 700, 0, (P.CORAL, P.MINT, P.BUTTER, P.LILAC), 110, 40)
    t.use(P.paint(P.BUTTER)).top(f.put("star", -348.5, 680, 21), 28, 0.8)
    t.stand()


def boards_right():
    t = Toy("right-toys")
    toys.rings(t, 1738, 300, 0, 34)
    toys.robot(t, 1752, 560, 0, 1.5)
    toys.car(t, 1716, 790, 0, P.BUTTER, 1.35)
    toys.marbles(t, 1690, 425, ((0, 0, 7, P.SKY), (22, 8, 7, P.CORAL), (40, -5, 7, P.MINT), (14, 24, 7, P.LILAC)))
    toys.drum(t, 1990, 420, 0, 52, 74)
    toys.bricks(t, 1930, 720, 0, (P.MINT, P.LILAC, P.CORAL), 46)
    t.stand()


def boards_front():
    """Small and low: the court's near edge is where players look past it."""
    t = Toy("front-toys")
    toys.crayon(t, 236, 962, 0.25, P.CORAL)
    toys.crayon(t, 322, 975, -0.2, P.SKY)
    toys.marbles(t, 560, 958, ((0, 0, 7, P.MINT), (24, 10, 7, P.BUTTER), (46, -2, 7, P.SKY), (22, -12, 7, P.PEACH)))
    toys.crayon(t, 1216, 968, -0.3, P.MINT)
    toys.marbles(t, 1010, 965, ((0, 0, 7, P.CORAL), (20, 9, 7, P.LILAC)))
    toys.crayon(t, 1296, 955, 0.35, P.BUTTER)
    for x, y in ((330, 1120), (1240, 1130)):
        toys.bricks(t, x, y, 0, (P.SKY, P.BUTTER, P.CORAL), 44)
    t.stand()


def stand():
    tent(-430, WALL + 96)
    dollhouse(2040, WALL + 78)
    boards_left()
    boards_right()
    boards_front()
