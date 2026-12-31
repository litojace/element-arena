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


def rope_bridge(terrain, x0, x1, sag=0.10, high=0.27):
    """Planks hung on ropes along the road from x0 to x1, a rope to hold on
    each side between two posts."""
    s = kit.Shape("rope-bridge", round(x0 * 10))
    dip = lambda x: -sag * 4 * (x - x0) * (x1 - x) / (x1 - x0) ** 2
    n = max(4, round((x1 - x0) / PLANK))
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        long = 2 * float(terrain.road_half(x)) * 0.90 + s.rnd.uniform(-0.02, 0.03)
        s.use(plank(s.rnd.randrange(4))).box((x, float(terrain.road_y(x)), dip(x) + 0.012), ((x1 - x0) / n - 0.012, long, 0.045), 0.007, (s.rnd.uniform(-0.02, 0.02), s.rnd.uniform(-0.02, 0.02), s.rnd.uniform(-0.012, 0.012)))
    for side in (-1, 1):
        edge = lambda x: float(terrain.road_y(x)) + side * float(terrain.road_half(x)) * 0.90
        xs = [x0 + (x1 - x0) * i / 14 for i in range(15)]
        droop = lambda x: high - 0.10 * 4 * (x - x0) * (x1 - x) / (x1 - x0) ** 2
        s.use(rope())
        s.tube([(x, edge(x), dip(x) - 0.012) for x in xs], 0.020, 8)
        s.tube([(x, edge(x), dip(x) + droop(x)) for x in xs], 0.017, 8)
        for x in xs[1:-1:2]:
            s.tube([(x, edge(x), dip(x)), (x, edge(x), dip(x) + droop(x))], 0.008, 6)
        for x in (x0, x1):
            s.use(weathered(2)).tube([(x, edge(x), -0.25), (x, edge(x), 0.42)], [0.058, 0.050], 12)
            s.use(rope())
            for z in (high - 0.02, high + 0.012, 0.0):
                s.lathe([(0.056, z - 0.012), (0.068, z), (0.056, z + 0.012)], 14, (x, edge(x), 0), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
