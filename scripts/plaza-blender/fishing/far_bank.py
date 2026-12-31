"""The far side of the pond: wooded hills in the haze, the Plaza's trees, its
fence, lamps, bushes and cattails, the boulders at the water, the rowboat.
Every place is today's (fight/paint/far-side.ts), as it is seen."""
import math

import plazakit  # noqa: F401
import kit
import nature
import numpy as np
import things
import waterside
from game_view import UNIT, UP
from kinds import GROUND, LITTLE, THING

from plaza import bush, lamp, tree
from plaza import palette as P

from .view import BANK, EYE, FAR, WIDE, across, lawn_at, on_lawn, on_water

seen = lambda x: WIDE - x  # today's painter works mirrored

TREES = [
    (60, "pine", 104, 30), (132, "pine", 82, 33), (446, "deep", 112, 31), (530, "pine", 96, 33), (774, "pine", 112, 32),
    (846, "pine", 84, 35), (1006, "deep", 104, 33), (1296, "pine", 92, 34), (1356, "pine", 114, 31), (1560, "deep", 118, 31),
    (1780, "pine", 100, 33), (1846, "pine", 78, 35), (2052, "deep", 110, 32), (2250, "pine", 108, 32), (2318, "pine", 84, 34),
    (2496, "pine", 100, 32), (10, "green", 158, 13), (214, "lime", 116, 19), (352, "green", 150, 15), (622, "autumn", 158, 13),
    (716, "lime", 104, 21), (938, "green", 136, 17), (1236, "mint", 126, 18), (1444, "cherry", 156, 13), (1540, "green", 106, 21),
    (1716, "green", 146, 15), (1918, "autumn", 124, 18), (2136, "green", 160, 13), (2226, "mint", 108, 20), (2412, "lime", 138, 16),
    (2560, "green", 152, 14),
]
BUSHES = [
    (430, "rose", 62, 5), (540, "green", 54, 8), (800, "flower", 66, 5), (1130, "mint", 60, 6), (1070, "green", 50, 9), (1340, "flower", 64, 5),
    (1626, "rose", 60, 6), (1806, "mint", 66, 5), (2030, "flower", 58, 6), (2330, "green", 64, 5), (120, "flower", 60, 5),
]
LAMPS = (566, 1050, 1592, 2050)   # as they are seen (scene-frame.ts)
REEDS = ((230, 74), (900, 88), (960, 70), (1985, 84), (2480, 72))
CROWN, TRUNK = 150, 58            # px: the size the tree's two parts are built at
DEEP = 17                         # px of the trunk that its crown hides
SLIM = 0.66                       # how thin a trunk is seen from over here, to the Plaza's own


class Woods:
    """The far side's trees: `own` crowns for those on the lawn, and one for
    each kind, stood again and again, on the hills."""

    def __init__(self):
        self.crowns, self.trunk = {}, tree.trunk_mesh(TRUNK, "0", 3)
        self.pines = [nature.pine(40 + i, ("#4f8a5a", "#3b7150", "#6ba565"), "#6b4a33", tip="#9cc77a") for i in range(3)]

    def stand(self, r, at, px, kind, wide, own=""):
        """`wide` px across where one px is `px` units."""
        turn = r.uniform(0, math.tau)
        if kind == "pine":
            k = wide * px / 0.98
            kit.stand(self.pines[int(r.integers(3))], at, k, turn, index=THING)
            return
        if kind + own not in self.crowns:
            crown = tree.crown_meshes(kind, CROWN, own or "7", fine=0.5)[0]
            # How high over the trunk's foot it sits: its underside round the trunk.
            under = min(v.co.z for v in crown.vertices if abs(v.co.x) < 0.09 and abs(v.co.y) < 0.12)
            self.crowns[kind + own] = crown, (TRUNK - DEEP) / UP - under
        crown, up = self.crowns[kind + own]
        k = wide * px * UNIT / CROWN
        kit.stand(self.trunk, at, (k * SLIM, k * SLIM, k), turn, index=THING)
        kit.stand(crown, (at[0], at[1], at[2] + up * k), k, r.uniform(-0.6, 0.6), index=THING, mirror=bool(r.integers(2)))


def lawn():
    cols, ups = np.linspace(-300, WIDE + 300, 180), np.linspace(-26, 60, 60)
    rows = [[on_lawn(c, u + 3.0 * math.sin(c / 210) * max(0, u / 40))[0] for c in cols] for u in ups]
    s = kit.Shape("lawn")
    s.use(kit.hue(P.GRASS, second=P.GRASS_LIT, rough=1.0, mottle=0.30, grain=3.0, bump=0.4, worn=0, vary=0))
    s.sheet(rows)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def hills(woods, r):
    """Two ranges of woods behind the meadow: real trees, paled by the haze."""
    # its distance, the row of its crest, how much that wanders, its trees' px
    for y0, crest, wander, wide, many in ((30, 84, 16, 44, 300), (52, 162, 24, 26, 800)):
        s = kit.Shape(f"hill{y0}")
        top = lambda c: crest + wander * (math.sin(c / 330 + y0) + 0.5 * math.sin(c / 142 + 2 * y0))
        s.use(kit.hue("#4c7f45", second="#6a9a52", rough=1, mottle=0.3, grain=2, worn=0, vary=0))
        cols = np.linspace(-200, WIDE + 200, 120)
        point = lambda c, u, y: (across(c, y), y, EYE + u * y / FAR)
        s.sheet([[point(c, 10 + (top(c) - 10) * k, y0 + 10 * k) for c in cols] for k in np.linspace(0, 1, 12)])
        kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
        # The crest is wooded without a gap, so no sky shows under its trees.
        crest_row = [(c + r.uniform(-4, 4), 1.0) for c in np.arange(-60, WIDE + 60, wide * 0.45)]
        slope = [(r.uniform(-60, WIDE + 60), r.uniform(0.15, 1.0)) for _ in range(many)]
        for c, k in crest_row + slope:
            y = y0 + 10 * k
            kind = ("pine", "deep", "green")[int(r.integers(3))]
            woods.stand(r, point(c, 10 + (top(c) - 10) * k - wide * 0.35, y), y / FAR, kind, wide * r.uniform(0.7, 1.2) * (0.7 if kind == "pine" else 1))


def fence():
    s = kit.Shape("fence", 5)
    k = 0.55
    for x0, x1 in ((450, 1120), (1390, 1760)):
        spots = [on_lawn(c, 24 + 5 * math.sin(c / 170))[0] for c in np.arange(x0, x1, 38)]
        for x, y, z in spots:
            s.use(kit.timber(P.WOOD, P.WOOD_DARK, vary=0)).tube([(x, y, z - 0.05), (x, y, z + 0.34 * k)], 0.030 * k, 8)
        for up in (0.13, 0.26):
            for a, b in zip(spots, spots[1:]):
                s.use(kit.timber("#c28d59", P.WOOD_DARK, vary=0)).tube([(a[0], a[1] - 0.03 * k, a[2] + up * k), (b[0], b[1] - 0.03 * k, b[2] + up * k)], 0.021 * k, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cobbles(r):
    """The pond's rim: boulders shoulder to shoulder, their feet in the water."""
    rock = [kit.hue(c, second="#a8a598", mottle=0.10, grain=9, bump=0.35, worn=0.3, moss=P.MOSS, mossy=0.4, vary=0.05) for c in P.BANK]
    kinds = [nature.stone(f"rim{i}", i, rock[i % len(rock)], 0.36, 0.23, 3, 0.18) for i in range(8)]
    for back, lift, size in ((0.16, 0.05, 0.75), (0.0, -0.02, 1.0)):
        col = -40.0
        while col < WIDE + 40:
            k = size * r.choice((0.55, 0.75, 0.95, 1.25)) * r.uniform(0.9, 1.1)
            kit.stand(kinds[int(r.integers(8))], (across(col, BANK), BANK + back + r.uniform(-0.05, 0.05), lift - 0.04 * k), k, r.uniform(0, math.tau), index=THING)
            col += 0.30 * k * FAR / BANK


def build():
    r = np.random.default_rng(23)
    woods = Woods()
    lawn()
    hills(woods, r)
    fence()
    cobbles(r)
    for x, kind, wide, up in TREES:
        at, px = on_lawn(seen(x), up)
        woods.stand(r, at, px, kind, wide, own=str(x))
    for x, kind, wide, up in BUSHES:
        at, px = on_lawn(seen(x), up)
        k = wide * px
        for mesh in bush.bush_meshes(kind, str(x), 0.8):
            kit.stand(mesh, at, k / 0.8, index=THING)
    post = lamp.lamp_mesh()
    for x in LAMPS:
        at, px = on_lawn(x, 12)
        kit.stand(post, at, 74 * px * UP / 116, index=THING)
    for x, tall in REEDS:
        at, px = on_water(seen(x), 345)
        kit.stand(waterside.reeds(f"farReeds{x}", 1.1, 1.0, 9, x), at, tall * px, index=LITTLE)
    at, px = on_water(1445, 352)
    boat = kit.Shape("boat", 4)
    things.hull(boat, 1.0, 0.34, 0.17, "#4a7fd0", wood="#3a66b4", planks=2, at=(0, 0, -0.03), faded="#6d9ae0", worn=0.15)
    kit.stand(boat.mesh(), at, 120 * px, 0.12, index=THING)
