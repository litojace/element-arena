"""The round window: a bolted frame, a cross, and what it looks out on."""
import math

import comickit  # noqa: F401
import bpy
import clouds
import kit
import numpy as np
from foliage import leaf_to_us
from kinds import GROUND, THING
from kit import TAU, Shape, hue
from outlines import turned
from room import EYE, FOCAL, HORIZON, MIDDLE, on_wall

from . import palette as P
from .shell import WINDOW

ROUND, CLEAR = 128.0, 104.0
CLOUD = (386.0, 244.0)


def frame():
    s = on_wall("window", *WINDOW, 4)
    v, f = turned([(ROUND, 0), (ROUND, -9), (ROUND - 3, -12), (CLEAR + 5, -12), (CLEAR + 1, -9), (CLEAR, 12)], 96)
    s.use(P.dark()).add(v, f, True)
    s.box((0, 0, 0), (9, 8, 2 * CLEAR + 4), 1.5)
    s.box((0, 0, 0), (2 * CLEAR + 4, 8, 9), 1.5)
    s.ball((0, -3, 0), 11, (1, 0.6, 1), 3)
    s.use(P.brass())
    for i in range(8):
        a = i / 8 * TAU + 0.39
        s.ball((116.5 * math.cos(a), -12, 116.5 * math.sin(a)), 4.6, (1, 0.6, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def outdoors():
    """Tree tops and far hills, seen from up here."""
    for k, (u, row, away, wide, tall, colour, second) in enumerate(((345, 330, 90, 13, 5.0, "#8fbfa6", "#7fb198"), (520, 326, 85, 12, 5.0, "#9ac8ac", "#88b89c"), (430, 352, 60, 14, 4.2, "#6fae62", "#5f9c55"))):
        s = Shape(f"far-hill{k}", k).use(hue(colour, second=second, worn=0, vary=0, bump=0.1, mottle=0.15, grain=3))
        s.ball((0, 0, 0), 1, (wide, 6, tall), 5)
        z = EYE + (HORIZON - row) / FOCAL * away
        kit.stand(s.mesh(), ((u - MIDDLE) / FOCAL * away, away, z - tall * 0.55), index=GROUND)
    r = np.random.default_rng(5)
    s = Shape("tree-tops", 6)
    for k in range(34):
        u, away = r.uniform(290, 570), r.uniform(24, 40)
        big = r.uniform(0.7, 1.15)
        s.use(P.leaf(int(r.integers(3)))).ball(((u - MIDDLE) / FOCAL * away, away, EYE - 0.9 + r.uniform(-0.3, 0.3) + (40 - away) * 0.01), big, (1, 1, 0.9), 4, 0.22)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def bird():
    """A bluebird on a branch out there. It stands still (owner, 8 Dec)."""
    s = on_wall("outside-branch", 0, 0, 7, out=-70)
    stem = [(560, 332), (520, 335), (488, 344), (452, 366)]
    s.use(P.bark()).tube([(u, 0, -row) for u, row in stem], [6, 5, 4, 2.2], 12)
    for i, (u, row, way, long) in enumerate(((452, 366, 3.6, 30), (470, 354, 5.0, 26), (500, 341, 4.6, 30), (452, 366, 4.6, 24))):
        leaf_to_us(s.use(P.leaf(i)), (u, -4, -row), way, long)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("bird", 490, 339, 8, out=-70)
    blue, pale = P.cloth("#4f9bd2", "#3f86bd"), P.cloth("#f3e6cc")
    s.use(blue).ball((0, 0, 14), 1, (14, 9, 10), 4)
    s.ball((-10, 0, 22), 8, n=4)
    s.box((17, 0, 15), (18, 7, 3), 1, (0, 0.25, 0))
    s.use(pale).ball((-3, -4, 11), 1, (9, 6.5, 7), 4)
    s.use(P.cloth("#35719f")).ball((4, -6, 15), 1, (10, 4, 5.5), 3)
    s.use(P.plain(P.GOLD, worn=0)).lathe([(2.4, 0), (0.1, 7)], 12, at=(-15, 0, 19))
    s.use(P.iron()).ball((-12, -7, 24), 1.5, n=2)
    for x in (-3, 3):
        s.tube([(x, 0, 5), (x, 0, -1)], 0.9, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cloud():
    """It drifts behind the sash: a picture alone, no shade on anything."""
    clouds.cloud(3, 0, 0, 5.0, 17, 0.62)
    puff = bpy.context.scene.collection.objects[-1]
    away = 60.0
    puff.location = ((CLOUD[0] - MIDDLE) / FOCAL * away, away, EYE + (HORIZON - CLOUD[1]) / FOCAL * away)
    puff.scale = (0.62,) * 3
    puff.visible_shadow = puff.visible_diffuse = False


def build():
    """What stands before the cloud: the frame, the bird on its branch."""
    frame()
    bird()
