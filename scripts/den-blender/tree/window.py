"""The round window: a bolted frame, a cross, and what it looks out on."""
import math

import comickit  # noqa: F401
import bpy
import clouds
import kit
import numpy as np
from birds import songbird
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
    s.box((0, 0, 0), (9, 8, 2 * CLEAR + 0.6), 1.5)
    s.box((0, 0, 0), (2 * CLEAR + 0.6, 8, 9), 1.5)
    s.ball((0, -3, 0), 11, (1, 0.6, 1), 3)
    s.use(P.brass())
    for i in range(8):
        a = i / 8 * TAU + 0.39
        s.ball((116.5 * math.cos(a), -12, 116.5 * math.sin(a)), 4.6, (1, 0.6, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def outdoors():
    """Tree tops and far hills, seen from up here."""
    for k, (u, row, away, wide, tall, colour, second) in enumerate(((366, 316, 90, 7.5, 5.0, "#7fb59c", "#70a68d"), (506, 330, 85, 8.0, 5.0, "#8cc0a0", "#7bb090"), (398, 352, 60, 5.2, 4.2, "#6fae62", "#5f9c55"), (528, 356, 55, 4.8, 4.2, "#7cb86a", "#6aa65b"))):
        s = Shape(f"far-hill{k}", k).use(hue(colour, second=second, worn=0, vary=0, bump=0.1, mottle=0.15, grain=3))
        s.ball((0, 0, 0), 1, (wide, 6, tall), 5)
        z = EYE + (HORIZON - row) / FOCAL * away
        kit.stand(s.mesh(), ((u - MIDDLE) / FOCAL * away, away, z - tall * 0.55), index=GROUND)
    r = np.random.default_rng(5)
    s = Shape("tree-tops", 6)
    for k in range(110):
        u, away = r.uniform(290, 570), r.uniform(24, 40)
        big = r.uniform(0.30, 0.55)
        s.use(P.leaf(int(r.integers(3)))).ball(((u - MIDDLE) / FOCAL * away, away, EYE - 0.75 + r.uniform(-0.55, 0.15) + (40 - away) * 0.01), big, (1, 1, 0.85), 4, 0.09)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def bird():
    """A bluebird on a branch out there. It stands still (owner, 8 Dec)."""
    s = on_wall("outside-branch", 0, 0, 7, out=-70)
    stem = [(545, 333), (520, 335), (488, 344), (452, 366)]
    s.use(P.bark()).tube([(u, 0, -row) for u, row in stem], [6, 5, 4, 2.2], 12)
    for i, (u, row, way, long) in enumerate(((452, 366, 3.6, 30), (470, 354, 5.0, 26), (500, 341, 4.6, 30), (452, 366, 4.6, 24))):
        leaf_to_us(s.use(P.leaf(i)), (u, -4, -row), way, long)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    songbird("bird", 490, 339, -70, ("#4f9bd2", "#3f86bd"), "#f3e6cc", "#35719f")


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
