"""A timber walkway laid along the trail's road, on posts."""
import math

import kit
from kinds import PAVING, THING
from kit import hue, timber
from things import rope

PLANK, POST_EVERY = 0.150, 1.18
BED = -0.62  # where its posts are lost in the ground


def weathered(n=0):
    return timber(("#a9825a", "#c8a274", "#98744f")[n % 3], "#604632", worn=0.5)


def plank(n):
    return hue(("#c6a97e", "#d2b68b", "#b99a70", "#c9ae86")[n % 4], second="#9d8060", wood="y", mottle=0.10, bump=0.35, worn=0.35)


def boardwalk(terrain, until, bed=BED):
    """Planks laid across, a beam along each edge, posts down to the sand.
    Returns where its posts stand."""
    s = kit.Shape("boardwalk")
    x, n = terrain.x0, 0
    while x < until - PLANK / 2:
        y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
        long = 2 * half + s.rnd.uniform(-0.015, 0.03)
        s.use(plank(s.rnd.randrange(4)))
        s.box((x, y + s.rnd.uniform(-0.008, 0.008), -0.022 + s.rnd.uniform(-0.006, 0.004)), (PLANK - 0.009, long, 0.045), 0.006, (s.rnd.uniform(-0.003, 0.003), s.rnd.uniform(-0.02, 0.02), s.rnd.uniform(-0.004, 0.004)))
        s.use(hue("#4a3a33", rough=0.6, metal=0.4, worn=0))
        for side in (-1, 1):
            for dx in (-0.03, 0.03):
                s.ball((x + dx, y + side * (half - 0.16), 0.002), 0.0075, (1, 1, 0.5), 1)
        x, n = x + PLANK, n + 1
    s.use(weathered(2))
    spots = []
    rail = [[], []]
    x = terrain.x0
    while x < until + 0.1:
        for i, side in enumerate((-1, 1)):
            rail[i].append((x, float(terrain.road_y(x)) + side * (float(terrain.road_half(x)) - 0.10), -0.095))
        x += 0.30
    for line in rail:
        for a, b in zip(line, line[1:]):
            mid = [(a[k] + b[k]) / 2 for k in range(3)]
            s.box(mid, (math.dist(a, b) + 0.01, 0.09, 0.10), 0.01, (0, 0, math.atan2(b[1] - a[1], b[0] - a[0])))
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    p = kit.Shape("posts")
    x = 0.34
    while x < until - 0.2:
        for side in (-1, 1):
            y = float(terrain.road_y(x)) + side * (float(terrain.road_half(x)) - 0.075)
            lean = p.rnd.uniform(-0.02, 0.02)
            p.use(weathered(2)).tube([(x + lean, y, bed), (x, y, -0.05)], [0.062, 0.054], 12)
            p.use(rope()).lathe([(0.060, -0.02), (0.070, 0.0), (0.060, 0.02)], 14, (x, y, -0.13), close=False)
            for _ in range(5):
                a = p.rnd.uniform(math.pi, math.tau)
                p.use(hue("#e8e2d2", worn=0)).ball((x + 0.058 * math.cos(a), y + 0.058 * math.sin(a), p.rnd.uniform(-0.28, -0.19)), 0.012, n=1)
            spots.append((x, y, 0.10, 0.12))
        x += POST_EVERY
    kit.stand(p.mesh(), (0, 0, 0), index=THING)
    return spots
