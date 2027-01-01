"""The roof's garden: a big pilea in a pot at the far left, and a planter of
basil and tomatoes at the right. What sways is a picture of its own."""
import math

import comickit  # noqa: F401
import kit
import nature
import numpy as np
from curves import through
from foliage import leaf_to_us
from kinds import THING
from mathutils import Matrix, Vector
from pictures import places

from . import palette as P
from .ground import on_deck

_AT = places("roof")["pictures"]
TOMATOES, PILEA = _AT["tomatoes"], _AT["monstera"]
PLANTER = 1830.0, 498.0
BOX = 94.0, 40.0, 56.0  # half its length, its depth, how high
POT = PILEA["x"] + PILEA["w"] / 2, 500.0


def planter():
    s = on_deck("planter", *PLANTER)
    half, deep, tall = BOX
    for k in range(3):
        s.use(P.oak() if k % 2 else P.dark_oak()).box((0, 0, 9 + 18.5 * k), (2 * half, 3.5, 17.4), 0.9)
    for x in (-half, half):
        s.use(P.oak()).box((x, deep / 2, 28), (3.5, deep, 55), 0.9)
        s.use(P.dark_oak()).box((x * 0.975, -2.6, 29), (9, 3, 58), 0.9)
        s.use(P.iron())
        for z in (9, 28, 46):
            s.ball((x * 0.975, -4.4, z), 1.3, n=2)
    s.use(P.soil()).box((0, deep / 2, tall - 7), (2 * half - 4, deep - 2, 6), 0.5)
    s.use(P.oak()).tube([(42, 18, tall - 8), (42, 18, tall + 108)], 2.2, 10)  # the tomatoes' stake
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for k, (x, size) in enumerate(((-62, 104), (-18, 90))):  # basil
        o = kit.stand(nature.bush(k + 3, ("#3f8a4b", "#62ab5b", "#92cd78")), (0, 0, 0), 1, k * 1.7, THING)
        at = on_deck("at", *PLANTER).m
        o.matrix_world = at @ _place(x, 20, tall - 4, size)
    watering_can()


def _place(x, y, z, size):
    return Matrix.Translation(Vector((x, y, z))) @ Matrix.Scale(size, 4)


def watering_can():
    s = on_deck("watering-can", 1958, 502, 3)
    mint = P.plain(P.MINT, second="#58bd9d", worn=0.25, rough=0.4)
    s.use(mint).lathe([(17, 0), (18, 2), (16, 32), (14.5, 33), (14.5, 30)], 36, close=False)
    s.tube([(-14, 0, 8), (-30, 0, 22), (-38, 0, 37)], [4, 2.8, 2.4], 14)
    s.use(P.brass()).tube([(-37, 0, 35.5), (-42, 0, 42)], [2.6, 7], 20)
    s.use(mint).tube(through([(-9, 0, 32), (-4, 0, 48), (8, 0, 46), (15, 0, 30), (17.5, 0, 12)], 8), 1.9, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tomatoes():
    s = on_deck("tomatoes", *PLANTER, 4)
    foot = BOX[2] - 6
    stem = through([(38, 14, foot), (45, 12, foot + 28), (38, 12, foot + 58), (45, 13, foot + 86), (42, 12, foot + 106)], 8)
    s.use(P.leaf(0)).tube(stem, [2.4 - 1.4 * i / len(stem) for i in range(len(stem))], 10)
    for k, (t, side, long) in enumerate(((0.16, -1, 30), (0.26, 1, 32), (0.42, -1, 32), (0.54, 1, 30), (0.68, -1, 27), (0.78, 1, 25), (0.92, -1, 20), (0.97, 1, 18))):
        x, y, z = stem[int(t * (len(stem) - 1))]
        s.use(P.leaf(0)).tube([(x, y, z), (x + side * long * 0.45, y - 3, z + 5)], 1.0, 6)
        for d in (-0.75, 0, 0.75):
            s.use(P.leaf(k + 1))
            leaf_to_us(s, (x + side * long * (0.32 + 0.12 * (d == 0)), y - 3, z + 4), (0.12 if side > 0 else math.pi - 0.12) + side * d, long * 0.72)
    for x, z, q in ((26, 26, 9), (58, 44, 8.5), (29, 56, 8.5), (55, 74, 7.5)):
        s.use(P.plain("#dc4134", second="#c63228", rough=0.25, worn=0)).ball((x, 2, foot + z), q, (1, 1, 0.9), 4)
        s.use(P.leaf(0))
        for a in np.linspace(0, math.tau, 5, endpoint=False):
            s.tube([(x, 2, foot + z + q * 0.86), (x + 0.62 * q * math.cos(a), 2 + 0.62 * q * math.sin(a) - 1, foot + z + q * 0.74)], [1.2, 0.3], 6)
        s.tube([(x, 2, foot + z + q * 0.85), (41, 10, foot + z + q + 9)], 0.8, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pot():
    s = on_deck("pilea-pot", *POT, 5)
    s.use(P.terracotta()).lathe([(28, 0), (36, 40), (40, 41), (40, 54), (35, 54), (34, 47)], 48, close=False)
    s.use(P.plain(P.GOLD, worn=0)).lathe([(32.6, 21), (34.6, 31)], 48, close=False)
    s.use(P.soil()).lathe([(34, 48), (0.5, 50)], 36, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pilea():
    """Round leaves, each on a long stalk from the middle."""
    s = on_deck("pilea", *POT, 6)
    for k, (x, y, z, q) in enumerate(((-46, 4, 96, 17), (-22, 10, 128, 18), (14, 12, 138, 17), (44, 6, 112, 19), (54, -6, 82, 15), (-56, -6, 70, 14), (-10, -4, 104, 20), (22, -8, 92, 18), (-30, -12, 82, 16), (4, -14, 74, 15))):
        s.use(P.leaf(2)).tube(through([(x * 0.06, y * 0.1, 48), (x * 0.4, y * 0.5, 48 + (z - 48) * 0.62), (x, y, z)], 7), 1.5, 8)
        lean = math.copysign(0.25, x)
        rows = []
        for r in np.linspace(0.02, 1, 7):
            rows.append([(x + q * r * math.cos(a), y - 2 - 3.5 * (1 - r * r), z + q * r * math.sin(a + lean) * 0.94) for a in np.linspace(0, math.tau, 33)])
        s.use(P.leaf(k)).sheet(rows, both=True)
        s.use(P.leaf(2))
        for a in np.linspace(0.3, math.tau + 0.3, 7, endpoint=False):
            s.tube([(x, y - 6, z), (x + 0.8 * q * math.cos(a), y - 4.1, z + 0.75 * q * math.sin(a + lean))], [0.7, 0.2], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (planter, pot):
        thing()
