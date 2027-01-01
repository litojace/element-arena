"""Small flat things on the snow, where nobody would take them for cover:
frosted grass, cones, and the reeds at the lake."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, LITTLE

from game_view import place

from . import palette as P
from . import skins
from .ground import on

# Where the grass shows through: x, y, how far it reaches (px).
PATCHES = (120, 120, 42), (430, 820, 36), (92, 566, 32), (700, 70, 28), (1180, 846, 32), (1480, 780, 40), (1170, 80, 34), (1508, 334, 30)
# The reeds: round the lake (radians), how many.
REEDS = (-2.62, 11), (-0.70, 9), (2.35, 9)


def straw():
    return [skins.skin(c, worn=0, mottle=0.08, crease=0, glow=0.18) for c in P.STRAW]


def blade(s, x, y, z, long, way, bend, wide=0.011):
    """One dry blade, bent over by the snow."""
    dx, dy = math.cos(way), math.sin(way)
    at = lambda u: (x + dx * bend * u * u, y + dy * bend * u * u, z + long * u * (1 - 0.25 * u * bend / max(long, 0.01)))
    side = (-dy * wide, dx * wide)
    rows = [[(p[0] - side[0] * (1 - u), p[1] - side[1] * (1 - u), p[2]), (p[0] + side[0] * (1 - u), p[1] + side[1] * (1 - u), p[2])] for u in (0, 0.35, 0.7, 0.98) for p in (at(u),)]
    s.sheet(rows)


def grass():
    r, tones = np.random.default_rng(91), straw()
    s = kit.Shape("frosted-grass")
    for cx, cy, reach in PATCHES:
        for _ in range(9):
            a, d = r.uniform(0, math.tau), reach * math.sqrt(r.random())
            x, y, z = on(cx + d * math.cos(a), cy + d * math.sin(a) * 0.65)
            for _ in range(int(r.integers(4, 8))):
                s.use(tones[int(r.integers(3))])
                blade(s, x + r.normal(0, 0.022), y + r.normal(0, 0.03), z + 0.02, r.uniform(0.07, 0.17), r.uniform(0, math.tau), r.uniform(0.02, 0.08))
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def reeds(hazards):
    """Stalks frozen in at the rim, brown heads on some."""
    r, tones = np.random.default_rng(95), straw()
    s = kit.Shape("reeds")
    for h in hazards:
        if h["kind"] != "ice":
            continue
        for a, many in REEDS:
            for k in range(many):
                turn, off = a + r.normal(0, 0.045), h["radius"] + r.uniform(2, 11)
                x, y, z = (float(v) for v in place(h["x"] + off * math.cos(turn), h["y"] + off * math.sin(turn), 2))
                long, lean = r.uniform(0.28, 0.46), r.uniform(-0.06, 0.06)
                if k % 3:
                    s.use(tones[int(r.integers(3))])
                    blade(s, x, y, z, long, r.uniform(0, math.tau), 0.10, 0.013)
                    continue
                at = lambda u: (x + lean * u * u, y, z + long * u)
                s.use(tones[1]).tube([at(-0.08), at(0.5), at(1)], [0.008, 0.007, 0.002], 5)
                s.use(skins.skin("#9a6038", "#7a4a2c", worn=0, crease=0.2)).tube([at(0.58), at(0.62), at(0.80), at(0.84)], [0.006, 0.019, 0.019, 0.006], 7)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def clods(layout):
    """Lumps the wind broke off the crests, each in its own small shade."""
    r, s = np.random.default_rng(99), kit.Shape("clods")
    s.use(skins.snow())
    keep = [(o["x"] + o["w"] / 2, o["y"] + o["h"] / 2, 85) for o in layout["cover"]] + [(h["x"], h["y"], h["radius"] + 45) for h in layout["hazards"]]
    for _ in range(26):
        cx, cy = float(r.uniform(30, 1570)), float(r.uniform(45, 880))
        if any(math.hypot(cx - a, cy - b) < free for a, b, free in keep):
            continue
        for k in range(int(r.integers(1, 4))):
            big = float(r.uniform(0.030, 0.055)) * (1 - 0.25 * k)
            x, y, z = on(cx + k * float(r.uniform(5, 9)), cy + float(r.uniform(-4, 4)))
            s.ball((x, y, z + big * -0.05), big, (1.4, 1, 0.55), 2, 0.5)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def sparkles():
    """A few crystals that catch the sun."""
    r, s = np.random.default_rng(101), kit.Shape("sparkles")
    s.use(skins.skin("#ffffff", worn=0, mottle=0, crease=0, glow=0.9))
    for _ in range(90):
        x, y, z = on(float(r.uniform(-40, 1640)), float(r.uniform(35, 895)))
        s.ball((x, y, z + 0.03), float(r.uniform(0.006, 0.011)), n=1)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def cones(cover):
    """Fallen from the two stands of pine."""
    r, s = np.random.default_rng(97), kit.Shape("cones")
    s.use(skins.skin("#7b5236", "#4f3324", grain=60, bump=0.8, worn=0.2))
    for o in cover:
        if o["h"] > 65:
            continue
        for side in (-1, 1, 1):
            x, y, z = on(o["x"] + o["w"] / 2 + side * (o["w"] / 2 + r.uniform(8, 26)), o["y"] + o["h"] + r.uniform(-14, 10))
            s.ball((x, y, z + 0.03), 0.030, (1.5, 1, 0.9), 2, 0.2)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
