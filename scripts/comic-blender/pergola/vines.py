"""The vines over it all: a thick roof of leaves whose edge hangs unevenly,
trailing shoots, wisteria, and what climbs the lattice."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape, hue, painted
from mathutils import Vector
from nature import leaves
from promenade import palette as P

import world_noise as wn

from .views import LATTICE_AT, PANEL, POSTS_AT, on

LEAF = ("#2f6b3c", "#478a48", "#7fb458")
SUNNY = "#93c45c"                    # where the sun finds a way through
NEAR, FAR = POSTS_AT - 1.7, LATTICE_AT + 0.5


# An ivy leaf's half, along its rib and out from it: two lobes and a long point.
HALF = ((0, 0), (-0.07, 0.17), (0.11, 0.45), (0.33, 0.25), (0.62, 0.20), (1, 0))


def leaflet(s, at, out, long):
    """One leaf that grows outward and lies back a little, folded on its rib."""
    way = (Vector(out) + Vector([s.rnd.uniform(-0.8, 0.8) for _ in range(3)])).normalized()
    side = way.cross(Vector((0.3, -1, 0.2))).normalized()
    lift = side.cross(way) * 0.25
    for sign in (-1, 1):
        half = [Vector(at) + (way * u + (side * sign + lift) * v) * long for u, v in HALF]
        s.add(half, [(0, 1, 2, 3), (0, 3, 4, 5)])


def edge(unit, away=POSTS_AT):
    """The row the leaves hang down to; higher in the middle, over the cast."""
    n = float(wn.at(np.array([[unit / 230.0]]), np.array([[away * 0.8]]), 1.0, 61, 3)[0, 0])
    return 92 + n * 110 - 40 * max(0.0, 1 - abs(unit - 1800) / 900)


def roof():
    s = Shape("vine-roof", 21)
    r, leaf, (sunny,) = s.rnd, leaves(LEAF), leaves((SUNNY,))
    s.use(hue("#1f4a2c", second="#2c5f36", worn=0, vary=0)).sheet([[(x, y, 2.09) for x in (-9, 9)] for y in (NEAR - 0.4, FAR + 0.3)], smooth=False, both=True)
    s.sheet([[(x, FAR + 0.05, z) for x in (-9, 9)] for z in (1.93, 2.10)], smooth=False, both=True)
    for i in range(15000):
        u, y, t = r.uniform(-60, 3660), r.uniform(NEAR, FAR), r.random() ** 0.55
        _, _, z = on(u, edge(u, y), y)
        x = (u - 1800) * y / PANEL.focal
        low = max(z, 1.45)
        spot = float(wn.at(np.array([[x * 1.7]]), np.array([[y * 1.7]]), 1.0, 67, 2)[0, 0])
        s.use(sunny if spot > 0.60 and r.random() < 0.35 else leaf[2] if t > 0.7 and r.random() < 0.35 else leaf[r.randrange(2)])
        leaflet(s, (x, y, 2.10 - (2.10 - low) * t), (r.uniform(-0.5, 0.5), -0.9, -0.7), r.uniform(0.075, 0.12))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def trailing(n=44):
    s = Shape("trailing", 23)
    r, leaf = s.rnd, leaves(LEAF)
    stem = painted("vine-stem", "#5c7a3c", worn=0, vary=0.1)
    bells = [hue(c, second="#efe2ff", mottle=0.10, worn=0, vary=0) for c in ("#8f6fd0", "#a586de", "#bda4ea")]
    for i in range(n):
        u, y = (i + r.random() * 0.8) / n * 3700 - 50, r.uniform(NEAR + 0.5, POSTS_AT - 0.2)
        k = y / PANEL.focal
        long = (44 + r.random() * 120 * (1 if abs(u - 1800) > 760 else 0.35)) * k
        x, _, top = on(u, edge(u, y) - 26, y)
        if i % 3:
            s.use(stem).tube([(x, y, top + 0.06), (x + 0.03, y, top - long * 0.5), (x - 0.012, y, top - long)], 0.0055, 5)
            for j in range(1, int(long / 0.045)):
                side = 1 if j % 2 else -1
                s.use(leaf[1 + r.randrange(2)])
                leaflet(s, (x + side * 0.008, y, top - j * 0.045), (side, -0.4, -0.5), r.uniform(0.055, 0.08))
            continue
        long += 0.09
        for j in range(74):  # wisteria, paler to its tip
            t = j / 74
            half, a = (1 - t) * 0.066 + 0.010, j * 2.4
            s.use(bells[min(2, int(t * 3 + r.random() * 0.8))]).ball((x + half * math.cos(a) * r.uniform(0.6, 1), y + half * math.sin(a) * 0.8, top - 0.02 - t * long), r.uniform(0.016, 0.022), (1, 1, 0.8), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def climbing(spans):
    s = Shape("climbing", 29)
    r, leaf = s.rnd, leaves(LEAF)
    for u0, u1 in spans:
        for _ in range(int((u1 - u0) * 1.3)):
            u, up = r.uniform(u0, u1), r.random() ** 1.7
            if up > 1.35 * float(wn.at(np.array([[u / 90.0]]), np.array([[4.0]]), 1.0, 63, 3)[0, 0]):
                continue
            x, y, z = on(u, 674 - up * 440, LATTICE_AT)
            s.use(leaf[r.randrange(3) if r.random() < 0.5 else 0])
            leaflet(s, (x, y - 0.03, max(0.02, z)), (r.uniform(-0.8, 0.8), -1, r.uniform(-0.4, 0.8)), r.uniform(0.065, 0.10))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
