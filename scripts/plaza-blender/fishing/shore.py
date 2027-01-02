"""Where the park meets the water: rocks in heaps with gaps between them, a
little beach at the path's end, cattails, the rowboat drawn up to it."""
import math

import plazakit  # noqa: F401
import kit
import nature
import numpy as np
import things
import waterside
from kinds import GRASS, LITTLE, THING
from plaza import palette as P

from .view import BANK, EYE, FAR, WIDE, across, on_water

BEACH = (1150, 1420)             # columns of the sand
REEDS = ((250, 78, 12), (330, 56, 7), (770, 92, 13), (830, 64, 8), (1492, 80, 11), (1960, 70, 8), (2140, 92, 14), (2215, 60, 7), (2500, 76, 10))  # column, px tall, how thick


def rocks(r):
    """Big ones where a heap begins, small ones to its ends; next to none on
    the beach."""
    skin = [kit.hue(c, second="#c9c4b4", mottle=0.10, grain=9, bump=0.35, worn=0.3, moss="#9dbb62", mossy=0.45, vary=0.05) for c in ("#cfc9b9", "#c0bbad", "#d9d2c1", "#c9c1ad")]
    kinds = [nature.stone(f"rim{i}", i, skin[i % 4], 0.42, 0.15 + 0.03 * (i % 4), 3, 0.30) for i in range(9)]
    lay = lambda col, y, up, k: kit.stand(kinds[int(r.integers(9))], (across(col, y), y, up * k), (k * r.uniform(0.9, 1.5), k, k), r.uniform(-0.5, 0.5) + math.pi * r.integers(2), index=THING)
    col = -60.0
    while col < WIDE + 60:
        if BEACH[0] < col < BEACH[1]:
            if r.random() < 0.5:
                lay(col, BANK - 0.5 * r.random(), -0.06, r.uniform(0.16, 0.34))
            col += r.uniform(30, 70)
            continue
        # A heap: its biggest in the middle, smaller ones shoulder to shoulder with it.
        big, half = r.uniform(0.75, 1.35), int(r.integers(1, 4))
        for i in range(-half, half + 1):
            k = big * (1 - 0.68 * abs(i) / (half + 0.6)) * r.uniform(0.85, 1.1)
            lay(col + i * big * 29 + r.uniform(-7, 7), BANK - 0.12 + r.uniform(-0.28, 0.12), -0.02, k)
            if i == 0 and big > 1.0:
                lay(col + r.uniform(-14, 14), BANK + 0.16, 0.12, k * 0.7)
        for _ in range(int(r.integers(1, 4))):
            lay(col + r.uniform(-1, 1) * (half + 1) * big * 32, BANK - r.uniform(0.2, 0.55), -0.05, r.uniform(0.14, 0.30))
        col += half * big * 58 + r.uniform(34, 110)


def beach():
    """Sand that comes down to the water and on under it."""
    s = kit.Shape("beach").use(kit.hue("#f2e2ba", second="#dcc797", rough=1, mottle=0.18, grain=7, bump=0.2, worn=0, vary=0))
    cols = np.linspace(BEACH[0] - 30, BEACH[1] + 30, 40)
    k = lambda c: math.sin(math.pi * (c - cols[0]) / (cols[-1] - cols[0])) ** 0.6
    s.sheet([[(across(c, BANK), BANK + 0.42 - (0.42 + 0.55 * k(c)) * t, EYE * 0.62 * (1 - t) - 0.02) for c in cols] for t in np.linspace(1, 0, 8)])
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def boat():
    """The blue rowboat, its oars shipped, one blade over the side."""
    at, px = on_water(1445, 350)
    s = kit.Shape("boat", 4)
    things.hull(s, 1.0, 0.34, 0.17, "#4a86dc", wood="#d9a86c", planks=2, at=(0, 0, -0.03), faded="#6d9ae0", worn=0.15)
    s.use(kit.timber("#e2b57c", "#9a6f42", vary=0)).tube([(-0.16, 0.05, 0.17), (0.58, -0.10, 0.27)], 0.012, 7)
    s.move((0.62, -0.108, 0.275), (0, -0.13, -0.2)).box((0, 0, 0), (0.15, 0.012, 0.055), 0.004)
    kit.stand(s.mesh(), at, 124 * px, 0.12, index=THING)


def build(r):
    beach()
    rocks(r)
    for i, (col, tall, thick) in enumerate(REEDS):
        at, px = on_water(col, 344 + i % 3)
        kit.stand(waterside.reeds(f"farReeds{i}", 1.1, 1.0, thick, 20 + i), at, tall * px, index=LITTLE)
    boat()
