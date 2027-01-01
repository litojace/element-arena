"""What stands round the shelf: the wall behind it, the hall's far wall with
its stone curtains, the shelf's own broken edges, and rocks in the lake."""
import math

import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from rock import Beds, Cut, Wall, block, cliff, rounded, sheet

import world_noise as wn
from game_view import UP, place

from . import palette as P
from .crystals import bunch
from .geode import BUNCHES
from .ground import BACK, BED, FAR, FRONT, LAKE, LEDGE, SHORE, SIDE, UPPER_LAKE

F = np.float32
# How high the wall behind the shelf stands (px across, px up).
SKYLINE = (-830, 58), (-240, 46), (60, 54), (330, 44), (620, 50), (800, 42), (1010, 50), (1330, 56), (1560, 46), (1900, 60), (2430, 50)
FAR_TOP = 330
# Rocks in the lake, with what grows on them: x, y, how wide (px), its hue.
ISLES = ((-150, 300, 96, P.VIOLET), (-110, 640, 62, P.TEAL), (-330, 520, 120, P.TEAL), (-250, 860, 80, P.BLUE), (-120, 1090, 90, P.TEAL), (-430, 1190, 110, P.BLUE),
         (1750, 270, 84, P.TEAL), (1716, 580, 104, P.VIOLET), (1910, 770, 124, P.TEAL), (1770, 1010, 74, P.AMBER), (2050, 1150, 100, P.VIOLET),
         (260, 1130, 92, P.TEAL), (650, 1210, 116, P.VIOLET), (1030, 1110, 76, P.BLUE), (1390, 1190, 100, P.TEAL), (-570, 240, 92, P.VIOLET), (2210, 390, 92, P.BLUE))


def walls():
    slate, deep = Beds(P.SLATE), Beds(P.DEEP)
    face = Cut(profile=((0, 0), (0.4, 0.03), (0.55, 0.10), (1, 0.15)), lumps=0.10, cracks=0.13, chips=0.014, round=0.014, broken=0.08, lip=0.75, facets=0.55, slope=0.10, sway=0.35, split=0.3, dust=0.05)
    front = Cut(profile=((0, -0.12), (0.5, 0.0), (1, 0.08)), lumps=0.11, cracks=0.13, chips=0.014, round=0.015, fine=0.024, lip=0.5, facets=0.6, sway=0.35, split=0.3, dust=0)
    edge = Cut(profile=((0, 0), (1, 0.04)), lumps=0.08, cracks=0.07, chips=0.008, round=0.012, dust=0, broken=0.04, lip=0.6, facets=0.5, sway=0.3, split=0.3)
    far = Cut(profile=((0, 0), (0.3, 0.05), (0.7, 0.10), (1, 0.12)), lumps=0.30, cracks=0.16, apart=0.9, chips=0.02, round=0.05, fine=0.034, lip=0.2, facets=1.1, sway=0.6, dust=0)
    foot = LAKE - BED
    cliff("back", [(-830, BACK), (2430, BACK)], lambda s: np.interp(s - 830, *zip(*SKYLINE)), P.SLATE, slate, Wall((80, 200), 74, 9, 4, face, 0.26), foot=foot, seed=3)
    cliff("far", [(-860, FAR), (2460, FAR)], FAR_TOP, P.DEEP, deep, Wall((150, 340), 100, 20, 0, far, 0.40), foot=UPPER_LAKE - BED, seed=5)
    rim = Wall((90, 200), 34, 5, 2, edge, 0.20)
    cliff("west", [(-6, 936), (-6, 20)], 7, P.SLATE, slate, rim, foot=foot, seed=8)
    cliff("east", [(1606, 20), (1606, 936)], 7, P.SLATE, slate, rim, foot=foot, seed=9)
    cliff("front", [(-SIDE - 14, FRONT), (1614 + SIDE, FRONT)], 0, P.SLATE, slate, Wall((90, 230), 46, 6, 2, front), foot=foot, seed=11)


def curtain(name, x, y, foot, top, wide, seed):
    """Stone that water laid down drop by drop, from the roof to the floor: a
    fluted column, wide at its foot and its head."""
    r = np.random.default_rng(seed)
    rows, cols = 90, 132
    t, a = np.meshgrid(np.linspace(0, 1, rows, dtype=F), np.linspace(0, math.tau, cols, endpoint=False, dtype=F), indexing="ij")
    waist = 0.46 + 0.62 * np.abs(t - float(r.uniform(0.40, 0.58))) ** 1.5 * 2.2
    folds = int(r.integers(7, 11))
    flute = 0.5 + 0.5 * np.cos(folds * a + 1.3 * np.sin(2 * a + seed) + 0.8 * np.sin(5 * t + seed))
    n = wn.at(a * 1.2 + seed * 5, t * 7, 1.0, 960 + seed, 4)
    # Rings where it stopped growing, and began again.
    ring = 0.05 * np.sin(t * 31 + 3 * n + seed) * smooth(0.0, 0.3, np.abs(t - 0.5))
    radius = wide / 200 * waist * (0.80 + 0.24 * flute + 0.22 * (n - 0.5) + ring)
    cx, cy, _ = place(x, y)
    z = (foot + (top - foot) * t) / UP
    tone = mix(rgb(P.DEEP.tones[1]), rgb(P.DEEP.top) * 1.45, np.clip(flute * 0.75 + n * 0.35, 0, 1))
    tone = mix(tone, rgb(P.STAIN), 0.45 * smooth(0.5, 0.75, n))
    return sheet(name, cx + radius * np.cos(a), cy + radius * np.sin(a), z, tone, around=True)


def curtains():
    r = np.random.default_rng(12)
    x, k = -820.0, 0
    while x < 2440:
        curtain(f"curtain-{k}", x, FAR + float(r.uniform(6, 20)), UPPER_LAKE - 4, FAR_TOP + 20, float(r.uniform(64, 128)), 20 + k)
        x, k = x + float(r.uniform(120, 260)), k + 1


def isles():
    cut = Cut(profile=((0, 0.0), (0.6, 0.05), (1, 0.16)), lumps=0.10, cracks=0.09, chips=0.014, round=0.04, fine=0.028, lip=0.5, facets=0.5, dust=0, sway=0.4)
    beds = Beds(P.DEEP)
    for k, (x, y, w, hue) in enumerate(ISLES):
        y = y - LAKE  # it stands where its water shows
        block(f"isle-{k}", rounded(x - w / 2, y - w * 0.24, x + w / 2, y + w * 0.20, 0.7, uneven=0.2, seed=k), LAKE + w * 0.16, P.DEEP, beds, cut, foot=LAKE - 8, seed=40 + k)
        bunch(f"isle-{k}-grown", x - w * 0.05, y - w * 0.04, LAKE + w * 0.14, w * 0.62, hue, 60 + k, 7)


# Crystals on the far shore, small with distance: x, y, how tall, hue.
FAR_SHORE = ((-640, -168, 60, P.BLUE), (-300, -160, 78, P.TEAL), (40, -164, 58, P.VIOLET), (352, -160, 74, P.TEAL), (640, -166, 54, P.BLUE), (985, -160, 80, P.TEAL), (1240, -166, 56, P.VIOLET), (1600, -160, 76, P.BLUE), (1900, -166, 60, P.TEAL), (2230, -160, 74, P.VIOLET))


def far_shore():
    for k, (x, y, tall, hue) in enumerate(FAR_SHORE):
        bunch(f"far-{k}", x, y, UPPER_LAKE - 3, tall, hue, 300 + k, 9, glow=0.6)


# Small ones along the top of the back wall: x, how tall (px), hue.
# Crystals on the back ledge's broad top, in twos and threes with bare rock between: x, how far back (px), how tall, hue.
WALL_TOP = ((40, 26, 36, P.TEAL), (74, 44, 19, P.BLUE), (258, 40, 17, P.VIOLET), (418, 24, 40, P.BLUE), (450, 38, 22, P.VIOLET), (390, 46, 18, P.TEAL), (664, 44, 18, P.AMBER), (884, 28, 20, P.TEAL), (1058, 26, 42, P.PINK), (1094, 42, 22, P.VIOLET), (1248, 44, 17, P.BLUE), (1406, 26, 34, P.AMBER), (1374, 44, 20, P.TEAL), (1566, 32, 24, P.TEAL))


def upon(x, y):
    """How high the rock lies here, in drawn px."""
    a, b, _ = place(x, y)
    hit, at, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), (float(a), float(b), 50.0), (0, 0, -1))
    return at.z * UP if hit else LEDGE


def wall_top():
    spots = [(x, BACK - back) for x, back, *_ in WALL_TOP]
    for k, ((x, y), up, (*_, tall, hue)) in enumerate(zip(spots, [upon(*at) for at in spots], WALL_TOP)):
        bunch(f"wall-{k}", x, y, up, tall, hue, 400 + k, 7)


def wall_foot():
    """Small ones that grow where the back wall meets the floor: here a big one
    with its young, there one alone, then bare rock."""
    r = np.random.default_rng(61)
    x = -380.0
    k = 0
    while x < 1980:
        hue = (P.TEAL, P.BLUE, P.VIOLET, P.TEAL, P.AMBER)[int(r.integers(5))]
        for n in range(int(r.choice((1, 1, 2, 3)))):
            bunch(f"foot-{k}", x, BACK + float(r.uniform(4, 10)), 0, float(r.uniform(24, 34) if n == 0 else r.uniform(11, 18)), hue, 440 + k, 5)
            x, k = x + float(r.uniform(17, 30)), k + 1
        x += float(r.uniform(70, 230))


def footing():
    """Stones that the ledge's crystals broke out of."""
    r = np.random.default_rng(31)
    s = kit.Shape("footing")
    s.use(kit.hue(P.SLATE.tones[1], second=P.SLATE.tones[3], grain=14, bump=0.4, worn=0.3, vary=0))
    for x, y, tall, *_ in BUNCHES:
        for k in range(9):
            a, b, c = place(x + tall * 0.42 * (k / 4 - 1) + float(r.uniform(-5, 5)), y + float(r.uniform(3, 9)), LEDGE)
            s.ball((float(a), float(b), float(c)), tall / 100 * float(r.uniform(0.06, 0.12)), (1.35, 1, 0.8), 2, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rubble():
    """What has come down, at the walls' feet and in the shallows."""
    r = np.random.default_rng(23)
    s = kit.Shape("rubble")
    tones = [kit.hue(P.SLATE.tones[k], second=P.SLATE.tones[(k + 1) % 5], grain=16, bump=0.4, worn=0.25, vary=0) for k in range(4)]
    spots = [(float(r.uniform(-20, 1620)), BACK + float(r.uniform(3, 13)), 0.0, 2.5 + 6 * float(r.random()) ** 2.5) for _ in range(70)]
    spots += [(float(r.uniform(-780, 2380)), float(r.uniform(SHORE + 4, SHORE + 26)), LEDGE, 3 + 9 * float(r.random()) ** 2.5) for _ in range(70)]
    spots += [(float(r.uniform(-60, 1660)), FRONT + float(r.uniform(6, 46)), LAKE, 6 + 14 * float(r.random()) ** 2) for _ in range(46)]
    for k, (x, y, up, q) in enumerate(spots):
        a, b, c = place(x, y, up)
        s.use(tones[k % 4]).ball((float(a), float(b), float(c) + q / 280), q / 100, (1.2, 1, 0.75), 2 if q < 9 else 3, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
