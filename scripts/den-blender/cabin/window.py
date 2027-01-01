"""The window on the night: a frame of dark timber let into the logs, a snowy
sill, plaid curtains tied back on a wooden rod."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from pictures import places
from room import on_wall

from . import palette as P

PANE = places("cabin")["pane"]
MIDDLE, ROD = (PANE["x0"] + PANE["x1"]) / 2, 124.0
HALF, TOP, FOOT = (PANE["x1"] - PANE["x0"]) / 2, PANE["y0"], PANE["y1"]
OUT = 38.0          # the rod, in front of the logs
TIED = 0.66         # how far down a curtain its tie is
HEM = 414.0
PLAID = 23.0        # one repeat of its check
FIR = 30.0          # the potted fir, clear of the snowman outside


def frame():
    s = on_wall("window-frame", MIDDLE, 0, 2)
    s.use(P.dark())
    bar = 15.0
    for side in (-1, 1):
        s.box((side * (HALF + bar / 2), -7, -(TOP + FOOT) / 2), (bar, 30, FOOT - TOP + 4), 2.2)
    s.box((0, -7, -(TOP - bar / 2)), (2 * HALF + 2 * bar + 10, 34, bar + 2), 2.4)
    s.box((0, -8, -(FOOT + 7)), (2 * HALF + 2 * bar + 18, 42, 13), 2.6)
    s.box((0, -8, -(FOOT + 19)), (2 * HALF + 2 * bar, 24, 12), 2.2)
    s.box((0, 2, -(TOP + FOOT) / 2), (6, 7, FOOT - TOP), 1.2)
    s.box((0, 2.8, -(TOP + 0.47 * (FOOT - TOP))), (2 * HALF, 7, 6), 1.2)  # let into the upright: never in one plane with it
    snow = P.snow()
    for side in (-1, 1):  # drifted into the corners of the lower panes
        for foot, big in ((FOOT, 1.0), (TOP + 0.47 * (FOOT - TOP) - 3, 0.55)):
            xs = np.linspace(0, HALF - 4, 14)
            high = [big * (2.0 + 13 * (x / HALF) ** 2.4) for x in xs]
            s.use(snow).slab([(side * x, -foot) for x in xs][::side] + [(side * x, -foot + h) for x, h in zip(xs, high)][::-side], 5, 9)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def sill():
    """Two pine cones and a little fir in a pot, inside on the sill."""
    s = on_wall("sill-things", MIDDLE, FOOT + 1, 3)
    s.use(P.plain("#c2613f")).lathe([(6.5, 0), (8.5, 12), (9.6, 12), (9.6, 15), (7.5, 15)], 24, at=(FIR, -16, 0))
    for k in range(5):
        s.use(P.needles(k)).lathe([(13 - 2.2 * k, 17 + 7 * k), (7 - 1.2 * k, 22 + 7 * k), (0.4, 29 + 7 * k)], 18, at=(FIR, -16, 0), wobble=0.22)
    s.use(P.plain(P.GOLD, glow=0.5, worn=0)).ball((FIR, -16, 59), 3.4, n=2)
    s.use(P.plain(P.HOT, worn=0))
    for a, z, r in ((-2.4, 24, 9.8), (-1.2, 31, 7.6), (-0.6, 23, 10.0), (-2.0, 39, 5.4)):
        s.ball((FIR + r * math.cos(a), -16 + r * math.sin(a), z), 1.9, n=2)
    for x, tilt in ((-30, 0.3), (12, -0.25)):
        for j in range(6):
            r = 6.4 * math.sin(math.pi * (0.24 + 0.70 * j / 6))
            s.use(P.cone(j)).lathe([(r * 0.5, 1 + j * 2.5), (r, 3.4 + j * 2.5), (r * 0.5, 4.2 + j * 2.5)], 11, at=(x + tilt * j, -17, 0), wobble=0.25)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _check(across, down):
    """The plaid's colour there: red, darker stripes both ways, thin cream
    lines."""
    red, deep, cream = (np.array(kit.linear(c)[:3]) for c in ("#cb3142", "#8e1b30", "#f0dfc4"))
    colour = red
    for at in (across, down):
        k = (at / PLAID) % 1
        colour = colour * (1 - 0.55 * _band(k, 0.30, 0.17)) + deep * 0.55 * _band(k, 0.30, 0.17)
    for at in (across, down):
        thin = 0.75 * _band((at / PLAID) % 1, 0.78, 0.035)
        colour = colour * (1 - thin) + cream * thin
    return colour


def _band(k, middle, half):
    return min(1.0, max(0.0, (half - abs(k - middle)) / 0.03 + 0.5))


def curtain(side):
    """Cloth in folds, drawn in at its tie and open again below it."""
    outer, inner = side * (HALF + 40.0), side * (HALF - 22.0)
    tall = HEM - ROD
    hold = lambda v: math.exp(-(((v - TIED) / (0.26 if v < TIED else 0.17)) ** 2))

    def point(t, v):
        a, b = outer - side * 5 * hold(v), inner + side * 27 * hold(v)
        fold = 5.5 * math.tau * t
        deep = 5.2 * (1 - 0.55 * hold(v)) * (0.65 + 0.35 * v)
        return a + (b - a) * t + 1.1 * math.cos(fold), -deep * math.sin(fold) - 3 * hold(v), -tall * v + 1.6 * math.cos(fold) * v ** 6

    n, m = 150, 260
    ts, vs = np.linspace(0, 1, n), np.linspace(0, 1, m)
    base = on_wall("curtain", MIDDLE, ROD, 4, out=OUT).m
    co = np.array([tuple(base @ kit.Vector(point(t, v))) for v in vs for t in ts])
    tint = np.array([_check(t * 88, v * tall) for v in vs for t in ts])
    grid = np.arange(n * m).reshape(m, n)
    faces = np.stack([grid[:-1, :-1], grid[1:, :-1], grid[1:, 1:], grid[:-1, 1:]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh(f"curtain{side}", co, faces if side > 0 else faces[:, ::-1], kit.tinted("plaid"), tint), (0, 0, 0), index=THING)
    s = on_wall("curtain-tie", MIDDLE, ROD, 5, out=OUT)
    s.use(P.wool(P.CREAM, "#e0cda8"))
    (a, _, high), (b, _, _) = point(0, TIED), point(1, TIED)
    band = [(a + (b - a) * t, -7.5 * math.sin(math.pi * (0.12 + 0.76 * t)), high - 3 * math.sin(math.pi * t)) for t in np.linspace(-0.04, 1.04, 24)]
    for dz in (-4, 0, 4):
        s.tube([(x, y - 3.2, z + dz) for x, y, z in band], 2.6, 8)
    x, y, z = band[-1]
    s.use(P.wool(P.GOLD)).tube([(x + side * 5, y - 7, z - 5), (x + side * 5, y - 7, z - 13)], [2.6, 2.2], 10).lathe([(2.2, -26), (4.6, -25), (2.4, -13)], 14, at=(x + side * 5, y - 7, z))
    s.use(P.dark())
    for i in range(6):  # a ring for every fold
        px, py, pz = point((i + 0.5) / 6, 0)
        s.tube([(px, 6.4 * math.cos(k), 5 + 6.4 * math.sin(k)) for k in np.linspace(0, math.tau, 17)], 1.1, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rod():
    s = on_wall("rod", MIDDLE, ROD - 5, 6, out=OUT)
    half = HALF + 40  # clear of the mittens' line
    s.use(P.cut_end()).tube([(-half, 0, 0), (half, 0, 0)], 3.4, 14)
    for side in (-1, 1):
        s.ball((side * (half + 4), 0, 0), 7, n=3)
        s.use(P.dark()).box((side * (half - 5), OUT / 2, -1), (5, OUT, 5), 1).use(P.cut_end())
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    frame()
    sill()
    rod()
    for side in (-1, 1):
        curtain(side)
