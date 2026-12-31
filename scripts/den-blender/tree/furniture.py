"""On the floor at the two sides: the cushion with its book and a paper plane
on the left, a crate of apples and a potted plant on the right; toadstools by
the roots; and the rug."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
import rugs
from kinds import THING
from kit import TAU, Shape
from mathutils import Vector
from outlines import star
from pictures import places
from room import floor

from . import palette as P

CUSHION, PLANE = (-106.0, 498.0), (104.0, 499.0)
CRATE, PLANT, TOADSTOOLS = (1706.0, 499.0), (1866.0, 500.0), (1586.0, 492.0)
RUG = places("tree")["rug"]
BANDS = (("#b07f3c", 3), ("#d6c7a0", 3), ("#a5644a", 3), ("#c39a55", 3), ("#d8caa6", 4), ("#a5644a", 2), ("#cfb27c", 99))


def cushion():
    s = Shape("cushion", 2)
    n = 48
    side = lambda t: (0.66 * math.copysign(abs(math.cos(t)) ** 0.55, math.cos(t)), 0.40 * math.copysign(abs(math.sin(t)) ** 0.55, math.sin(t)))
    rows = [(q, 0.10 + 0.11 * way * (1 - q ** 4) ** 0.6) for way, qs in ((1, np.linspace(0.02, 1, 14)), (-1, np.linspace(1, 0.02, 14)[1:])) for q in qs]
    s.use(P.cloth("#dca63f", "#c98f33")).sheet([[(q * side(t)[0], q * side(t)[1], max(z, 0.004)) for t in np.linspace(0, TAU, n + 1)] for q, z in rows][::-1])
    s.use(P.cloth("#c1812c")).tube([(side(t)[0] * 1.004, side(t)[1] * 1.004, 0.10) for t in np.linspace(0, TAU, n + 1)], 0.012, 8)
    s.move((0.16, -0.06, 0.262), (0.42, 0, 0.12))
    s.use(P.plain(P.PAPER, worn=0)).box((0, 0, 0), (0.29, 0.21, 0.030), 0.004)
    s.use(P.plain("#4f86b4", worn=0.2))
    for z in (-0.018, 0.018):
        s.box((0, 0, z), (0.31, 0.23, 0.008), 0.003)
    s.use(P.plain(P.GOLD, worn=0)).add([(x, y, 0.0235) for x, y in star(0.055)[::-1]], [tuple(range(10))[::-1]])
    x, y = floor(*CUSHION)
    s.move()
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def paper_plane():
    s = Shape("paper-plane", 3).use(P.plain("#fbf6ea", worn=0))
    nose, tail = (0.24, 0, 0.05), -0.16
    for side in (-1, 1):
        s.sheet([[nose, nose], [(tail, 0.012 * side, 0.085), (tail, 0.13 * side, 0.105)]], smooth=False, both=True)
        s.sheet([[nose, nose], [(tail, 0.012 * side, 0.085), (tail, 0, 0.006)]], smooth=False, both=True)
    x, y = floor(*PLANE)
    kit.stand(s.mesh(), (x, y, 0), 1.25, 0.35, index=THING)


def crate():
    s = Shape("crate", 4)
    w, d, h = 0.86, 0.46, 0.38
    s.use(P.dark()).box((0, 0, 0.03), (w - 0.04, d - 0.04, 0.03), 0.004)
    s.box((0, 0, 0.23), (w - 0.06, d - 0.06, 0.02), 0.003)
    for k in range(3):
        z = 0.07 + 0.125 * k
        s.use(P.beam())
        for y in (-d / 2, d / 2):
            s.box((0, y, z), (w, 0.028, 0.105), 0.008)
        for x in (-w / 2 + 0.014, w / 2 - 0.014):
            s.box((x, 0, z), (0.028, d - 0.03, 0.105), 0.008)
        s.use(P.iron())
        for x in (-w / 2 + 0.05, w / 2 - 0.05):
            s.ball((x, -d / 2 - 0.022, z), 0.010, n=2)
    s.use(P.dark())
    for x in (-w / 2 + 0.05, w / 2 - 0.05):
        s.box((x, -d / 2 + 0.03, h / 2 + 0.01), (0.05, 0.03, h), 0.006)
    r = np.random.default_rng(4)
    spots = [(-0.30, -0.10, 0), (-0.10, -0.12, 1), (0.11, -0.10, 0), (0.31, -0.11, 0), (-0.20, 0.09, 0), (0.0, 0.08, 0), (0.22, 0.09, 1), (0.02, -0.02, 2)]
    for x, y, k in spots:
        z = 0.375 + (0.115 if k == 2 else 0.0)
        s.use(P.plain("#8fbf5a" if k == 1 else "#cf3a46", second="#a9cc6c" if k == 1 else "#b52c39", mottle=0.15, rough=0.35, worn=0)).ball((x, y, z), 0.095, (1, 1, 0.92), 4)
        s.use(P.dark()).tube([(x, y, z + 0.075), (x + 0.012, y, z + 0.115 + r.uniform(0, 0.01))], 0.006, 6)
    x, y = floor(*CRATE)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def plant():
    s = Shape("plant", 5)
    s.use(P.plain("#cc7d52", second="#b8683f", mottle=0.12)).lathe([(0.12, 0), (0.17, 0.27), (0.19, 0.275), (0.19, 0.33), (0.165, 0.33), (0.155, 0.28)], 40, close=False)
    s.use(P.plain("#5a3d2e", worn=0)).lathe([(0.16, 0.29), (0.01, 0.30)], 30, close=False)
    for k in range(7):
        a = k * TAU / 7 + 0.5
        out = Vector((math.cos(a) * 0.42, math.sin(a) * 0.42, 0.95)).normalized() if k else Vector((0.05, 0, 1))
        rows = []
        for t in np.linspace(0, 1, 12):
            mid = Vector((0.03 * math.cos(a), 0.03 * math.sin(a), 0.29)) + out * (0.62 * t) + Vector((math.cos(a), math.sin(a), 0)) * (0.16 * t * t)
            half = 0.075 * math.sin(math.pi * min(1, 0.12 + 0.88 * t)) ** 0.8
            across_ = Vector((-math.sin(a), math.cos(a), 0)) if abs(math.sin(a)) > 0.5 else Vector((-math.sin(a), math.cos(a) * 0.4, 0)).normalized()
            rows.append([tuple(mid + across_ * (half * v)) for v in (-1, -0.5, 0, 0.5, 1)])
        s.use(P.leaf(k)).sheet(rows, both=True)
    x, y = floor(*PLANT)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def toadstools():
    s = Shape("toadstools", 6)
    for x, y, big, cap in ((0, 0, 1.0, P.HOT), (0.14, 0.03, 0.72, "#dfa368"), (-0.09, 0.06, 0.55, P.HOT)):
        s.use(P.plain(P.PAPER, worn=0)).lathe([(0.026 * big, 0), (0.020 * big, 0.10 * big)], 18, at=(x, y, 0))
        s.use(P.plain(cap, rough=0.5)).lathe([(0.018 * big, 0.085 * big), (0.085 * big, 0.082 * big), (0.078 * big, 0.115 * big), (0.045 * big, 0.155 * big), (0.002, 0.170 * big)], 28, at=(x, y, 0))
    x, y = floor(*TOADSTOOLS)
    kit.stand(s.mesh(), (x, y, 0), index=THING)


def rug():
    rugs.braided(RUG, BANDS, "#7d4a30")


def build():
    for thing in (cushion, paper_plane, crate, plant, toadstools, rug):
        thing()
