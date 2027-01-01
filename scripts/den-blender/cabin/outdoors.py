"""The winter night in the window: snowy hills, firs, a neighbour's cabin with
a light on, a snowman, the moon. The falling snow, the smoke and the star that
twinkles are the Lobby's own."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LAMP, THING
from kit import Shape, hue
from pictures import places
from room import EYE, FOCAL, HORIZON, MIDDLE

from . import palette as P

SMOKE = places("cabin")["smoke"]  # where the smoke leaves the neighbour's chimney
MOON = (1050.0, 190.0, 15.0)


def _there(u, row, away):
    return ((u - MIDDLE) / FOCAL * away, away, EYE + (HORIZON - row) / FOCAL * away)


def _hill(name, u, row, away, wide, tall, colour, deep):
    """A rounded snowfield, its top at `row`."""
    x, y, z = _there(u, row, away)
    unit = away / FOCAL
    s = Shape(name).use(hue(colour, second=deep, mottle=0.06, grain=6, bump=0.1, worn=0, vary=0, rough=1.0))
    s.ball((0, 0, 0), 1, (wide * unit, 0.12 * away, tall * unit), 5)
    kit.stand(s.mesh(), (x, y, z - tall * unit), index=GROUND)


def mountains():
    for k, (away, foot, points, colour) in enumerate(((300, 330, ((930, 300), (966, 262), (988, 280), (1016, 244), (1040, 270), (1066, 252), (1110, 290)), "#8f98d2"), (230, 340, ((930, 318), (960, 296), (1000, 310), (1036, 286), (1070, 306), (1096, 288), (1120, 312)), "#a9b2e2"))):
        s = Shape(f"mountains{k}", k).use(P.plain(colour, worn=0, rough=1.0))
        ring = [(points[-1][0], foot), *reversed(points), (points[0][0], foot)]
        flat = [_there(u, row, away) for u, row in ring]
        s.slab([(x, z) for x, _, z in flat][::-1], away, away + 1)
        s.use(P.snow())
        for i in range(1, len(points) - 1):  # their white tops
            (ax, ay), (bx, by), (cx, cy) = points[i - 1], points[i], points[i + 1]
            if by < ay and by < cy:
                part = lambda px, py, t: (bx + (px - bx) * t, by + (py - by) * t)
                cap = [(bx, by - 1), part(ax, ay, 0.42), (bx - 3, by + 9), (bx + 2, by + 6), (bx + 5, by + 11), part(cx, cy, 0.42)]
                s.slab([(x, z) for x, _, z in (_there(u, row, away - 2) for u, row in cap)], away - 2, away - 1)
        kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def moon():
    u, row, r = MOON
    away = 39.0  # nearer than the haze begins, over hills it doesn't meet
    s = Shape("moon").use(hue("#fff6dc", second="#ece0c4", glow=2.2, mottle=0.08, grain=5, worn=0, vary=0, bump=0))
    s.ball((0, 0, 0), r * away / FOCAL, n=4)
    kit.stand(s.mesh(), _there(u, row, away), index=LAMP)


def fir(u, row, away, tall, seed):
    """Tier on tier, each with snow on it; its foot at `row`."""
    s = Shape("fir", seed)
    s.use(P.dark()).tube([(0, 0, -4), (0, 0, 0.3 * tall)], 0.035 * tall, 8)
    for k in range(5):
        t = k / 5
        z0, r = tall * (0.12 + 0.78 * t), tall * 0.26 * (1 - 0.80 * t)
        z1 = z0 + tall * 0.27
        s.use(P.needles(k + seed)).lathe([(r * 0.7, z0 + 0.01 * tall), (r, z0), (r * 0.45, (z0 + z1) / 2), (0.1, z1)], 17, wobble=0.16)
        s.use(P.snow()).lathe([(r * 0.80, z0 + tall * 0.050), (r * 0.44, (z0 + z1) / 2 + tall * 0.012), (0.1, z1 + tall * 0.012)], 11, wobble=0.45, close=False)
    x, y, z = _there(u, row, away)
    kit.stand(s.mesh(), (x, y, z), away / FOCAL, index=THING)


def neighbour():
    """A small cabin under a deep roof of snow, its chimney's top at SMOKE."""
    s = Shape("neighbour", 5)
    s.use(P.log(0))
    for k in range(5):
        s.tube([(-14, -8, 2 + 3.6 * k), (14, -8, 2 + 3.6 * k)], 2.1, 10)
    s.box((0, 0, 9), (27, 15, 18), 0.5)
    s.slab([(-13.5, 17), (13.5, 17), (0, 31)], -8.6, 8)
    s.use(P.plain("#ffd873", glow=1.7, worn=0)).box((0, -10.4, 9.5), (8, 1, 8), 0.2)
    s.use(P.dark()).box((0, -11, 9.5), (1, 1, 8), 0.1).box((0, -11, 9.5), (8, 1, 1), 0.1)
    s.use(P.stone(4)).box((8.5, 0, 28), (6, 6, 15), 0.5)
    s.use(P.snow())
    for side in (-1, 1):
        s.slab([(0, 30), (side * 19, 11.5), (side * 19.5, 16), (0, 36)][::-side], -13, 11, smooth=False)
    s.box((8.5, 0, 36.2), (7.4, 7.4, 2.4), 0.8)
    for x, r in ((-12, 9), (1, 12), (13, 10)):  # drifted against its front
        s.ball((x, -9, -1), 1, (r, 6, 4.5), 4)
    away = 60.0
    x, y, z = _there(SMOKE["x"] - 8.5, SMOKE["y"] + 37.5, away)
    kit.stand(s.mesh(), (x, y, z), away / FOCAL, index=THING)


def snowman():
    s = Shape("snowman", 6)
    s.use(P.snow()).ball((0, 0, 13), 15, (1, 1, 0.92), 4).ball((0, 0, 33), 11, n=4).ball((0, 0, 49), 8.6, n=4)
    s.use(P.soot())
    for x, z in ((-3.2, 51), (3.2, 51)):
        s.ball((x, -7.9, z), 1.3, n=2)
    for z in (30, 36):
        s.ball((0, -10.8, z), 1.3, n=2)
    for a in np.linspace(-0.9, 0.9, 5):
        s.ball((4.4 * math.sin(a), -7.6, 47.5 - 3.4 * math.cos(a)), 0.7, n=2)
    s.use(P.plain("#ee8a35", worn=0)).tube([(0, -7.5, 48.6), (3.4, -14, 48)], [1.5, 0.2], 10)
    s.use(P.wool(P.GOLD)).tube([(9.0 * math.cos(a), 8.4 * math.sin(a), 41.5) for a in np.linspace(0, math.tau, 25)], 2.4, 9)
    s.slab([(3, 41), (8, 40), (9, 26), (4.5, 26)], -12.5, -10)
    s.use(P.dark())
    for side in (-1, 1):
        s.tube([(side * 9, 0, 35), (side * 18, -1, 41), (side * 24, -1, 47)], [1.2, 0.9, 0.6], 7)
        s.tube([(side * 18, -1, 41), (side * 23, -1, 40.5)], [0.8, 0.5], 6)
    s.use(P.soot()).lathe([(10, 55.5), (10, 57), (6.4, 57), (6.2, 67), (0.2, 67)], 24)
    s.use(P.wool(P.HOT)).lathe([(6.8, 57), (6.8, 60)], 24, close=False)
    away = 14.0
    kit.stand(s.mesh(), _there(1000, 372, away), 0.86 * away / FOCAL, index=THING)


def build():
    mountains()
    moon()
    _hill("far-hill", 1070, 298, 80, 130, 60, "#b7c2ea", "#a3aede")
    _hill("mid-hill", 960, 318, 45, 120, 60, "#ccd5f3", "#b4c0e8")
    _hill("near-hill", 1050, 354, 20, 190, 80, "#e3e9fa", "#cbd6f2")
    _hill("sill-drift", 960, 372, 13, 120, 60, "#eef2fd", "#d6dff6")
    neighbour()
    for k, (u, row, away, tall) in enumerate(((1086, 312, 58, 40), (1010, 306, 62, 30), (996, 304, 64, 24), (980, 340, 30, 74), (1034, 346, 27, 40), (1064, 352, 24, 62), (960, 356, 19, 96))):
        fir(u, row, away, tall, k)
    snowman()
