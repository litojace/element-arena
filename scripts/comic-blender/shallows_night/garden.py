"""Inkwell Gardens on the far shore, as they show from the Shallows by night: a
long low bank, clipped trees and hedges, a pavilion, and paper lanterns strung
between them, unlit (the comic lights them: scenery/shallows-lanterns.ts says
where each hangs). Heights are over the horizon, in the picture's units."""
import math

import trailkit  # noqa: F401
import kit
from gardens import palette as P
from gardens.masonry import swept_roof, trim, wood
from kinds import THING
from kit import Shape, hue
from nature import cloud_tree, leafy, leaves

FOOT = 508  # the row the bank's foot shows on
SPAN = (1048, 2516)
# Across, how tall, which.
TREES = ((1104, 36, "maple"), (1202, 64, "cherry"), (1331, 92, "cypress"), (1462, 82, "maple"), (1891, 98, "evergreen"),
         (2037, 84, "cherry"), (2183, 80, "cypress"), (2333, 52, "maple"), (2458, 32, "evergreen"))
HEDGES = ((1270, 80), (1398, 66), (1528, 76), (1822, 86), (1968, 78), (2114, 84), (2262, 74))  # across, how wide
PAVILION = (1677, 140)
LANTERNS = ((1267, 26, 0.86), (1397, 38, 1.0), (1523, 30, 0.92), (1678, 52, 1.12), (1811, 40, 0.96), (1969, 58, 1.16), (2110, 36, 0.9), (2261, 28, 0.82))
# What the cord is tied to, between the lanterns.
TIES = {"left": ((1202, 42), (1331, 58), (1462, 56), (1612, 84)), "right": ((1742, 84), (1891, 66), (2037, 66), (2183, 52), (2333, 36))}


def tree(kind):
    if kind == "cypress":
        s = Shape("cypress", 5)
        s.use(wood(0)).tube([(0, 0, -0.05), (0, 0, 0.3)], 0.03, 7)
        for z, r in ((0.22, 0.13), (0.42, 0.155), (0.62, 0.125), (0.80, 0.085), (0.92, 0.045)):
            leafy(s, (0, 0, z), r, leaves(P.EVERGREEN), (1, 1, 1.15), 210, (0.030, 0.050), -0.9)
        return s.mesh()
    tones = {"maple": P.MAPLE, "cherry": P.CHERRY, "evergreen": P.EVERGREEN}[kind]
    return cloud_tree(kind, 3, tones, P.BARK, 1.0)


def hedge():
    s = Shape("far-hedge", 4)
    for i in range(7):
        leafy(s, ((i - 3) * 0.145, 0, 0.09), 0.105, leaves(P.HEDGE), (1, 1, 0.95), 130, (0.026, 0.044), -0.5)
    return s.mesh()


def pavilion():
    """Four posts and a rail under a roof whose corners sweep up; 1 tall."""
    s = Shape("far-pavilion", 2)
    s.use(hue(P.STONE, worn=0.2)).box((0, 0, 0.0), (0.86, 0.60, 0.06), 0.01)
    for x in (-0.36, -0.22, 0.22, 0.36):
        for y in (-0.22, 0.22):
            s.use(wood(0)).tube([(x, y, 0), (x, y, 0.60)], 0.022, 8)
    for x in (-0.29, 0.29):
        for z in (0.09, 0.20):
            s.use(wood(1)).box((x, -0.22, z), (0.14, 0.022, 0.020), 0.003)
    swept_roof(s, (0, 0, 0.58), 0.52, 0.36, (0.06, 0.04), 0.30, 0.10, ridge=False)
    s.use(trim()).lathe([(0.030, 0.86), (0.042, 0.90), (0.018, 0.94), (0.022, 0.96), (0.003, 1.0)], 10)
    return s.mesh()


def cord(s, place, spots):
    """From tie to tie, hanging a little lower at each lantern between them."""
    points = [place(u, up) for u, up in spots]
    for a, b in zip(points, points[1:]):
        s.tube([tuple(p + (q - p) * t - (0.02 * math.sin(math.pi * t) if i == 2 else 0) for i, (p, q) in enumerate(zip(a, b))) for t in (0, 0.25, 0.5, 0.75, 1)], 0.010, 4)


def lantern(s, x, y, z, r, n):
    s.use(hue(P.PAPERS[(3, 0, 1, 3)[n % 4]], worn=0, vary=0, glow=0.10))
    s.lathe([(r * math.sin(math.pi * (0.12 + 0.76 * u)) ** 0.7, r * 1.25 * (1 - 2 * u)) for u in (i / 10 for i in range(11))], 14, (x, y, z))
    s.use(hue("#2b2140"))
    for up in (1.28, -1.28):
        s.lathe([(r * 0.45, r * (up - 0.09)), (r * 0.45, r * (up + 0.09))], 10, (x, y, z))
    s.tube([(x, y, z + r * 1.3), (x, y, z + r * 1.9)], 0.008, 4)


def grow(camera):
    away = camera.away_at(FOOT)
    unit = away / camera.focal
    where = lambda u, up=0.0, near=0.0: (camera.spot(u, away)[0], away - near, camera.eye + (camera.horizon - 504 + up) * unit)
    ground = lambda u: where(u)[:2] + (0.03,)
    s = kit.Shape("far-bank").use(hue("#3f5a52", second="#56745c", mottle=0.3, worn=0))
    x0, x1 = where(SPAN[0])[0], where(SPAN[1])[0]
    s.ball(((x0 + x1) / 2, away + 1.0, 0.0), 1, ((x1 - x0) / 2, 1.6, 0.14), 5, 0.02)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    meshes = {kind: tree(kind) for kind in ("maple", "cherry", "cypress", "evergreen")}
    for i, (u, tall, kind) in enumerate(TREES):
        kit.stand(meshes[kind], ground(u), (tall + 4) * unit, 1.1 * i, index=THING)
    bush = hedge()
    for u, wide in HEDGES:
        x, y, z = ground(u)
        kit.stand(bush, (x, y - 0.4, z), wide * unit, index=THING)
    kit.stand(pavilion(), ground(PAVILION[0]), (PAVILION[1] + 4) * unit, index=THING)
    s = kit.Shape("far-lanterns")
    s.use(hue("#8d93c4", worn=0, vary=0))
    heads = {side: sorted([*ties, *((u, up + 13 * k) for u, up, k in LANTERNS if ties[0][0] < u < ties[-1][0])]) for side, ties in TIES.items()}
    for spots in heads.values():
        cord(s, lambda u, up: where(u, up, 0.45), spots)
    for n, (u, up, k) in enumerate(LANTERNS):
        lantern(s, *where(u, up, 0.45), 7.5 * k * unit, n)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
