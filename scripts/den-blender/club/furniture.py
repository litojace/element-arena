"""What stands on the floor at the two sides, clear of the party: the arcade,
a skateboard, the plant; the beanbag with a comic and a can, the lamp. And the
two lamps that hang from the ceiling."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import TAU, Shape, hue
from mathutils import Matrix, Vector
from room import FOCAL, MIDDLE, UNIT, WALL, across, floor, up
from scipy.interpolate import PchipInterpolator

from . import palette as P
from .on_the_wall import SOCKET, disc, star
from .shell import CEILING

ARCADE_AT = 1592.0    # where its middle shows, against the wall
BOARD_AT = 1790.0
PLANT = (1900.0, 500.0)
BEANBAG = (-130.0, 497.0)
COMIC, CAN = (-296.0, 512.0), (-16.0, 508.0)
LAMP = (118.0, 487.0)
HANGING = (284.0, 1316.0)


def side_panel(s, outline, x0, x1):
    """An outline of (y, z) given a width from x0 to x1."""
    q = len(outline)
    v = [(x0, y, z) for y, z in outline] + [(x1, y, z) for y, z in outline]
    f = [tuple(range(q)), tuple(range(2 * q - 1, q - 1, -1))] + [((i + 1) % q, i, q + i, q + (i + 1) % q) for i in range(q)]
    return s.add(v, f)


class Leaning:
    """A flat face of the cabinet: where a point (across, up it, out) lies."""

    def __init__(self, foot, top):
        (y0, z0), (y1, z1) = foot, top
        far = math.hypot(y1 - y0, z1 - z0)
        self.foot, self.way, self.long = (y0, z0), ((y1 - y0) / far, (z1 - z0) / far), far

    def at(self, x, u, out=0.0):
        (y, z), (dy, dz) = self.foot, self.way
        return x, y + dy * u - dz * out, z + dz * u + dy * out

    def patch(self, s, outline, out=0.0, thick=0.006):
        n = len(outline)
        v = [self.at(x, u, out + thick) for x, u in outline] + [self.at(x, u, out) for x, u in outline]
        s.add(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)])


SCREEN = Leaning((-0.34, 0.86), (-0.20, 1.24))
DESK = Leaning((-0.56, 0.72), (-0.35, 0.80))
MARQUEE = Leaning((-0.40, 1.33), (-0.44, 1.53))
HALF = 0.34


def arcade():
    """A cabinet with its screen asleep on a starry game; its lights are the
    Lobby's own (dens/club.ts)."""
    s = Shape("arcade", 2)
    body, deep = P.plain("#4a86a4", second="#417893", mottle=0.08, worn=0.25), P.plain("#2f5f78", worn=0.2)
    side = [(0, 0), (0, 1.55), (-0.44, 1.55), (-0.42, 1.30), (-0.24, 1.26), (-0.36, 0.86), (-0.58, 0.74), (-0.56, 0.66), (-0.42, 0.60), (-0.42, 0)]
    for k in (-1, 1):
        side_panel(s.use(body), side, k * HALF - 0.022, k * HALF + 0.022)
        s.use(P.plain("#f1c257", worn=0.2))  # a stripe that follows its edge
        for a, b in (((-0.10, 0.10), (-0.10, 1.45)), ((-0.16, 0.10), (-0.16, 1.45))):
            side_panel(s, [a, b, (b[0] - 0.035, b[1]), (a[0] - 0.035, a[1])], k * (HALF + 0.022) - 0.003, k * (HALF + 0.022) + 0.003)
    w = 2 * HALF - 0.044
    s.use(deep).box((0, -0.19, 0.35), (w, 0.38, 0.62), 0.01)
    s.box((0, -0.18, 1.0), (w, 0.10, 1.0), 0.005)
    s.use(P.iron()).box((0, -0.385, 0.33), (0.24, 0.02, 0.34), 0.008)  # the coin door
    s.use(P.brass())
    for x in (-0.05, 0.05):
        s.box((x, -0.40, 0.42), (0.018, 0.012, 0.055), 0.003)
    s.box((0, -0.40, 0.24), (0.12, 0.012, 0.05), 0.004)
    s.use(P.plain("#f4ead6", worn=0.1))
    DESK.patch(s, [(-w / 2, 0), (w / 2, 0), (w / 2, DESK.long), (-w / 2, DESK.long)], -0.03, 0.03)
    s.use(deep).box((0, -0.50, 0.68), (w, 0.10, 0.07), 0.012)
    s.use(P.iron()).tube([DESK.at(-0.19, 0.12, 0.0), DESK.at(-0.19, 0.12, 0.10)], 0.012, 10)
    s.use(P.plain("#d8404f", rough=0.3)).ball(DESK.at(-0.19, 0.12, 0.125), 0.034, n=3)
    for x, colour in ((0.02, "#f1c257"), (0.12, "#7fcf92"), (0.22, "#8cc8e6")):
        s.use(P.plain(colour, rough=0.35)).ball(DESK.at(x, 0.115 + 0.02 * (x > 0.1), 0.006), 0.032, (1, 1, 0.55), 3)
    s.use(P.iron())
    SCREEN.patch(s, [(-w / 2, 0), (w / 2, 0), (w / 2, SCREEN.long), (-w / 2, SCREEN.long)], -0.02, 0.02)
    s.use(hue("#22304f", second="#2b3d63", rough=0.25, worn=0, vary=0, glow=0.25, mottle=0.1))
    SCREEN.patch(s, _soft_rect(0.50, 0.31, 0, 0.205, 0.03), 0.0)
    game = lambda colour: s.use(hue(colour, worn=0, vary=0, glow=0.55, mottle=0))
    game("#7fcf92")
    SCREEN.patch(s, [(-0.23, 0.065), (0.23, 0.065), (0.23, 0.095), (0.10, 0.12), (0.02, 0.10), (-0.10, 0.13), (-0.23, 0.10)], 0.006, 0.002)
    game("#ffe9a8")
    for x, u, r in ((-0.16, 0.30, 0.020), (0.05, 0.26, 0.012), (0.17, 0.31, 0.014), (-0.05, 0.32, 0.008), (0.12, 0.21, 0.008)):
        SCREEN.patch(s, star(r, x, u), 0.006, 0.002)
    game("#f08d92")
    SCREEN.patch(s, disc(0.026, -0.07, 0.165, 20), 0.006, 0.002)
    s.use(P.plain("#f4c95e", glow=0.35, worn=0))
    MARQUEE.patch(s, _soft_rect(w, 0.185, 0, 0.10, 0.012), 0.0, 0.02)
    for x, r, colour in ((-0.18, 0.048, "#d8404f"), (0, 0.066, "#fdf3dc"), (0.18, 0.048, "#d8404f")):
        s.use(P.plain(colour, worn=0, glow=0.2))
        MARQUEE.patch(s, star(r, x, 0.10), 0.02, 0.006)
    s.use(deep).box((0, -0.22, 1.555), (2 * HALF + 0.05, 0.47, 0.03), 0.008)
    kit.stand(s.mesh(), (across(ARCADE_AT) * (WALL - 0.32) / WALL, WALL - 0.08, 0), index=THING)


def _soft_rect(w, h, x, z, r):
    pts = []
    for cx, cz, a0 in ((x + w / 2 - r, z - h / 2 + r, -90), (x + w / 2 - r, z + h / 2 - r, 0), (x - w / 2 + r, z + h / 2 - r, 90), (x - w / 2 + r, z - h / 2 + r, 180)):
        pts += [(cx + r * math.cos(math.radians(a0 + k * 22.5)), cz + r * math.sin(math.radians(a0 + k * 22.5))) for k in range(5)]
    return pts


def skateboard():
    """On its tail against the wall, its underside to us."""
    s = Shape("skateboard", 3)
    foot, lean = (across(BOARD_AT), WALL - 0.36, 0.02), math.atan2(0.30, 0.95)
    s.m = Matrix.Translation(Vector(foot)) @ Matrix.Rotation(-lean, 4, "X") @ Matrix.Rotation(0.05, 4, "Y")
    long, half = 1.0, 0.125
    outline = [(half * math.cos(a), 0.125 + 0.125 * math.sin(a)) for a in np.linspace(math.pi, TAU, 14)] + [(half * math.cos(a), long - 0.125 + 0.125 * math.sin(a)) for a in np.linspace(0, math.pi, 14)]
    s.use(P.plain("#e2a45c", second="#d0914a", worn=0.2)).slab(outline, -0.012, 0.012)
    s.use(P.plain("#d8404f", worn=0.25)).slab([(-half * 0.92, 0.40), (half * 0.92, 0.46), (half * 0.92, 0.56), (-half * 0.92, 0.50)], -0.015, -0.011)
    s.use(P.plain("#f4ead6", worn=0.25)).slab([(-half * 0.92, 0.53), (half * 0.92, 0.59), (half * 0.92, 0.63), (-half * 0.92, 0.57)], -0.015, -0.011)
    for z in (0.24, 0.76):
        s.use(P.iron()).box((0, -0.03, z), (0.10, 0.03, 0.09), 0.006)
        s.tube([(-0.115, -0.062, z), (0.115, -0.062, z)], 0.013, 8)
        s.use(P.plain("#f4ead6", rough=0.5))
        for x in (-0.105, 0.105):
            s.tube([(x - 0.020, -0.062, z), (x + 0.020, -0.062, z)], 0.036, 18)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pot():
    s = Shape("pot", 4)
    s.use(P.plain("#d3825a", second="#bd6c46", mottle=0.12)).lathe([(0.15, 0), (0.21, 0.27), (0.235, 0.275), (0.235, 0.34), (0.20, 0.34), (0.19, 0.29)], 40, close=False)
    s.use(hue("#5a3d2e", mottle=0.2, grain=40, worn=0, vary=0)).lathe([(0.195, 0.295), (0.01, 0.31)], 30, close=False)
    x, y = floor(*PLANT)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def leaves():
    """The plant's leaves: a picture of their own, that stirs from the pot."""
    s = Shape("leaves", 5)
    greens = [hue(c, second=d, mottle=0.14, grain=12, bump=0.15, worn=0.05, vary=0, rough=0.55) for c, d in (("#4f9458", "#3f7f4b"), ("#68aa62", "#559654"), ("#86c274", "#6fb064"))]
    stalk = P.plain("#7fae5c", worn=0)
    for i in range(15):
        a, k = i * 2.4 + 0.4, i / 14
        reach, tall, big = 0.42 - 0.22 * k, 0.55 + 0.80 * k, 0.34 - 0.08 * k
        out = Vector((math.cos(a), math.sin(a), 0))
        stem = [Vector((0, 0, 0.30)) + out * (reach * 0.9 * t ** 1.6) + Vector((0, 0, (tall - 0.30) * (1 - (1 - t) ** 1.7))) for t in np.linspace(0, 1, 9)]
        s.use(stalk).tube([tuple(p) for p in stem], [0.012 - 0.006 * t for t in np.linspace(0, 1, 9)], 7)
        _leaf(s.use(greens[i % 3]), stem[-1], out, big)
    x, y = floor(*PLANT)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def _leaf(s, foot, out, long):
    """A broad leaf that arches over, folded a little along its rib."""
    side = Vector((-out.y, out.x, 0))
    rows = []
    for t in np.linspace(0, 1, 14):
        mid = foot + out * (long * t * 0.92) + Vector((0, 0, long * (0.42 * t - 0.75 * t * t)))
        half = long * 0.34 * math.sin(math.pi * min(1, 0.05 + t * 0.95)) ** 0.75
        rows.append([tuple(mid + side * (half * v) + Vector((0, 0, 0.22 * half * abs(v) ** 1.3))) for v in (-1, -0.66, -0.33, 0, 0.33, 0.66, 1)])
    s.sheet(rows, both=True)


BAG = PchipInterpolator([0, 0.10, 0.30, 0.55, 0.80, 0.95, 1], [0.42, 0.49, 0.52, 0.455, 0.30, 0.15, 0.035])  # how wide it is at each share of its height


def beanbag():
    """A soft sack, broad where it slumps on the floor and drawn in to the
    loop it is carried by; hollow in front, where somebody just sat."""
    s = Shape("beanbag", 6)
    panels, tall = 6, 0.68

    def point(u, v):
        a = u * TAU
        out = np.array([math.cos(a), math.sin(a)])
        seam = 1 - 0.045 * math.exp(-((((u * panels) % 1) - 0.5) / 0.05) ** 2) * math.sin(math.pi * min(1, v + 0.05)) ** 0.5
        slack = 0.016 * math.sin(a * 7 + 11 * v) * math.exp(-((v - 0.20) / 0.12) ** 2) + 0.010 * math.sin(a * 13 - 6 * v) * math.exp(-((v - 0.62) / 0.14) ** 2)
        x, y = out * (float(BAG(v)) * seam + slack)
        sat = math.exp(-(((x - 0.06) / 0.26) ** 2 + ((v - 0.58) / 0.24) ** 2)) * max(0.0, -out[1]) ** 2
        return 1.06 * x - 0.05 * v * v, 0.96 * y + 0.12 * v * v + 0.13 * sat, tall * v - 0.05 * sat

    vs = np.linspace(0, 1, 44)
    cloths = [P.cloth("#6d9ab8", "#5f8caa"), P.cloth("#83adc6", "#749fba")]
    for k in range(panels):  # each panel from one seam to the next
        us = np.linspace((k + 0.5) / panels, (k + 1.5) / panels, 24)
        s.use(cloths[k % 2]).sheet([[point(u, v) for u in us] for v in vs])
    s.use(P.cloth("#f0e4c8"))
    for k in range(panels):  # its piping, along the seams
        s.tube([point((k + 0.5) / panels, v) for v in vs], 0.0065, 6)
    x, y, z = point(0, 1)
    x -= 0.035
    s.tube([(x + 0.045 * math.cos(t), y, z - 0.012 + 0.062 * math.sin(t)) for t in np.linspace(0, math.pi, 14)], 0.011, 8)
    s.use(cloths[0]).ball((x, y, z - 0.004), 0.040, (1, 1, 0.55), 3)
    x, y = floor(*BEANBAG)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def comic():
    """Left open on the floor."""
    s = Shape("comic", 7)
    page = lambda side: [[(side * t * 0.20, y, 0.012 + 0.030 * math.sin(math.pi * t) * (1 - 0.3 * t)) for t in np.linspace(0, 1, 9)] for y in (-0.15, 0.15)]
    for side in (-1, 1):
        s.use(P.plain("#fbf6ea", worn=0)).sheet(page(side)[::side], both=True)
        for k, (t0, t1, y0, y1, colour) in enumerate(((0.10, 0.52, 0.02, 0.12, "#8cc8e6"), (0.58, 0.92, 0.02, 0.12, "#f1c257"), (0.10, 0.92, -0.12, -0.01, "#e98a78" if side < 0 else "#9bd08a"))):
            on = lambda t, y: (side * t * 0.20, y, 0.0135 + 0.030 * math.sin(math.pi * t) * (1 - 0.3 * t))
            s.use(P.plain(colour, worn=0)).sheet([[on(t, y) for t in np.linspace(t0, t1, 6)] for y in (y0, y1)][::side], both=True)
    x, y = floor(*COMIC)
    kit.stand(s.mesh(), (x, y, 0), 1.0, 0.35, index=THING)


def can():
    s = Shape("can", 8)
    s.use(P.iron()).lathe([(0.032, 0), (0.040, 0.010), (0.040, 0.150), (0.033, 0.160), (0.031, 0.156), (0.002, 0.155)], 28, close=False)
    s.use(P.plain("#59a88c", rough=0.35, worn=0.1)).lathe([(0.0405, 0.016), (0.0405, 0.146)], 28, close=False)
    s.use(P.plain("#fdf3dc", rough=0.4, worn=0)).lathe([(0.0412, 0.060), (0.0412, 0.100)], 28, close=False)
    x, y = floor(*CAN)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def lamp():
    """A standing lamp, off in the morning, plugged in at the skirting."""
    x, y = floor(*LAMP)
    s = Shape("lamp", 9).use(P.brass())
    s.lathe([(0.17, 0), (0.17, 0.018), (0.15, 0.030), (0.03, 0.045), (0.018, 0.07)], 40)
    s.tube([(0, 0, 0.05), (0, 0, 1.20)], 0.015, 12)
    s.ball((0, 0, 0.62), 0.026, n=3)
    s.use(P.cloth("#f3e6c8", "#ead9b4")).lathe([(0.255, 1.14), (0.165, 1.50), (0.160, 1.50), (0.248, 1.14)], 48, close=False)
    s.use(P.cloth("#d9a84e"))
    for r, z in ((0.256, 1.145), (0.166, 1.495)):
        s.tube([(r * math.cos(i * TAU / 48), r * math.sin(i * TAU / 48), z) for i in range(49)], 0.009, 6)
    s.use(P.brass()).tube([(0.10, -0.12, 1.16), (0.10, -0.12, 0.99)], 0.003, 5)
    s.ball((0.10, -0.12, 0.98), 0.013, n=2)
    kit.stand(s.mesh(), (x, y, 0), index=THING)
    wire = Shape("wire", 9).use(P.iron())
    sx, sz = across(SOCKET[0]), up(SOCKET[1] + 6)
    line = [Vector(p) for p in ((x + 0.12, y + 0.05, 0.012), (x + 0.42, y + 0.45, 0.010), (sx + 0.18, WALL - 0.55, 0.010), (sx + 0.05, WALL - 0.16, 0.012), (sx, WALL - 0.10, 0.10), (sx, WALL - 0.09, sz))]
    pts = []
    for i in range(len(line) - 1):  # a soft curve through them
        a, b, c, d = line[max(i - 1, 0)], line[i], line[i + 1], line[min(i + 2, len(line) - 1)]
        for t in np.linspace(0, 1, 8, endpoint=False):
            pts.append(tuple(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    wire.tube([(px, py, max(pz, 0.009)) for px, py, pz in pts] + [tuple(line[-1])], 0.008, 7)
    kit.stand(wire.mesh(), (0, 0, 0), index=THING)


def hanging_lamps():
    away = 5.3
    for i, u in enumerate(HANGING):
        s = Shape(f"hanging-lamp{i}", i)
        s.use(P.brass()).lathe([(0.07, -0.03), (0.07, 0.0)], 28)
        s.use(P.iron()).tube([(0, 0, -0.02), (0, 0, -0.24)], 0.008, 8)
        s.use(P.brass()).lathe([(0.030, -0.29), (0.034, -0.24), (0.012, -0.22)], 20)
        s.use(P.plain("#7fb5a6", second="#6fa596", rough=0.35, worn=0.1)).lathe([(0.235, -0.47), (0.225, -0.43), (0.16, -0.34), (0.06, -0.28), (0.03, -0.28)], 48, close=False)
        s.use(P.plain("#fbf4e2", worn=0, rough=0.4)).lathe([(0.03, -0.285), (0.06, -0.286), (0.155, -0.346), (0.220, -0.434), (0.235, -0.47)], 48, close=False)
        s.use(P.plain("#fffaf0", rough=0.3, worn=0, glow=0.3)).ball((0, 0, -0.41), 0.072, n=3)
        kit.stand(s.mesh(), ((u - MIDDLE) / FOCAL * away, away, CEILING), index=THING)


def build():
    for thing in (arcade, skateboard, pot, beanbag, comic, can, lamp, hanging_lamps):
        thing()
