"""What the trail walks on in the Shallows: Driftdock's boardwalk on its
posts, and past the frozen pool the Idol Causeway and the landing before the
idol's steps."""
import math

import kit
from camera import UNIT
from kinds import PAVING, THING
from kit import hue, timber

from . import palette as P

PLANK, POST_EVERY = 0.150, 1.18
SLAB = 0.46
BED = -0.62  # where posts and walls are lost in the sand


def ruin(n=0):
    return hue((P.RUIN, "#b9b491")[n % 2], second=P.RUIN_LIT, moss=P.MOSS, mossy=0.42, mottle=0.18, grain=18, bump=0.5, worn=0.45)


def weathered(n=0):
    return timber((P.WOOD, P.WOOD_LIT, "#98744f")[n % 3], P.WOOD_DARK, worn=0.5)


def plank(n):
    return hue(("#c6a97e", "#d2b68b", "#b99a70", "#c9ae86")[n % 4], second="#9d8060", wood="y", mottle=0.10, bump=0.35, worn=0.35)


def boardwalk(terrain, until):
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
            p.use(weathered(2)).tube([(x + lean, y, BED), (x, y, -0.05)], [0.062, 0.054], 12)
            p.use(rope_()).lathe([(0.060, -0.02), (0.070, 0.0), (0.060, 0.02)], 14, (x, y, -0.13), close=False)
            for _ in range(5):
                a = p.rnd.uniform(math.pi, math.tau)
                p.use(hue("#e8e2d2", worn=0)).ball((x + 0.058 * math.cos(a), y + 0.058 * math.sin(a), p.rnd.uniform(-0.28, -0.19)), 0.012, n=1)
            spots.append((x, y, 0.10, 0.12))
        x += POST_EVERY
    kit.stand(p.mesh(), (0, 0, 0), index=THING)
    return spots


def rope_():
    return hue("#c9a871", second="#8f7048", grain=40, worn=0.1)


def causeway(terrain, start):
    """Cut stone in two courses on a wall of blocks, weed in its joints."""
    wall, top = kit.Shape("causeway-wall"), kit.Shape("causeway")
    x, n = start, 0
    while x < terrain.x1:
        y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
        for row, at in enumerate((y - half / 2, y + half / 2)):
            dx = 0 if row else SLAB * 0.45
            top.use(ruin(top.rnd.randrange(2)))
            top.box((x + dx + SLAB / 2, at, -0.045 + top.rnd.uniform(-0.010, 0.006)), (SLAB - 0.020, half - 0.022, 0.10), 0.018, (top.rnd.uniform(-0.008, 0.008), top.rnd.uniform(-0.010, 0.010), top.rnd.uniform(-0.01, 0.01)))
        for course in range(3):
            wall.use(ruin(1))
            wall.box((x + SLAB / 2 + (course % 2) * 0.2, y, -0.165 - course * 0.15), (SLAB - 0.014, 2 * half - 0.06 + course * 0.07, 0.142), 0.016)
        x += SLAB
    kit.stand(wall.mesh(), (0, 0, 0), index=THING)
    kit.stand(top.mesh(), (0, 0, 0), index=PAVING)


def landing(terrain, x, back, wide):
    """The paved landing from the idol's foot (`back`) to the causeway, and
    two steps down from it into the Lagoon."""
    front = float(terrain.road_y(x)) - float(terrain.road_half(x)) - 0.12
    s = kit.Shape("landing")
    rows = max(3, round((back + 0.4 - front) / 0.42))
    deep = (back + 0.4 - front) / rows
    for j in range(rows):
        cols = round(wide / 0.52)
        for i in range(cols + j % 2):
            u0, u1 = max(0, i - 0.5 * (j % 2)) / cols, min(cols, i + 1 - 0.5 * (j % 2)) / cols
            s.use(ruin(s.rnd.randrange(2)))
            s.box((x - wide / 2 + wide * (u0 + u1) / 2, front + deep * (j + 0.5), 0.012 + s.rnd.uniform(-0.008, 0.006)), (wide * (u1 - u0) - 0.02, deep - 0.02, 0.10), 0.016, (s.rnd.uniform(-0.006, 0.006), s.rnd.uniform(-0.006, 0.006), 0))
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    f = kit.Shape("landing-steps")
    for k in range(4):
        n = round((wide + k * 0.3) / 0.6)
        for i in range(n):
            f.use(ruin(i + k))
            f.box((x + ((i + 0.5) / n - 0.5) * (wide + 0.05 + k * 0.30), (front + back) / 2 - 0.05 - k * 0.11, -0.085 - k * 0.115), ((wide + 0.05 + k * 0.30) / n - 0.012, back - front + k * 0.22, 0.112), 0.014)
    kit.stand(f.mesh(), (0, 0, 0), index=THING)
