"""The bamboo all round: a few stems made once and stood in the moss many times
over, dwarf bamboo and stones between them. None grows up over the deck."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING

from . import palette as P
from .bamboo import clump, greens, plant
from .build import Built, at
from .garden import LANTERNS
from .ground import EDGE, FRONT, GARDEN, RAKED, RAKED_FRONT, level

# Each kind of stem: how tall (drawn px), how thick, its lean and tone.
KINDS = (250, 5.6, 14, 0), (300, 6.4, -10, 1), (215, 4.8, 18, 2), (275, 5.8, -20, 0), (190, 4.4, -8, 3), (330, 6.8, 8, 2)
LEFT, RIGHT, LOWEST = -EDGE - RAKED - 26, 1600 + EDGE + RAKED + 26, FRONT + RAKED_FRONT + 26
CLEAR = FRONT + 112         # no leaf is drawn above this row in front of the deck
ROOF_BACK = -150
WAY_OUT = 96                # px to each side of the paved way left open


def stems():
    """The kinds, each a mesh standing at the world's own origin."""
    out = []
    for n, (tall, r, lean, tone) in enumerate(KINDS):
        s = Built(f"bamboo-{n}", n)
        plant(s, 0, 0, 0, tall, r, greens(P.LEAF_DARK if n == 3 else P.LEAF), lean, tone, gap=27, first=0.34, long=34, many=3, arch=34)
        out.append((s.mesh(), tall))
    return out


def tufts():
    out = []
    for n in range(4):
        s = Built(f"tuft-{n}", n)
        clump(s, 0, 0, 0, 30, 26, greens(P.LEAF_DARK if n % 2 else P.LEAF), 12)
        out.append(s.mesh())
    return out


def spots(rnd, x0, x1, y0, y1, apart):
    """Places strewn evenly, none nearer another than about half of `apart`."""
    for j in range(max(1, round((y1 - y0) / apart))):
        for i in range(max(1, round((x1 - x0) / apart))):
            yield x0 + (i + rnd.uniform(0.15, 0.85)) * apart, y0 + (j + rnd.uniform(0.15, 0.85)) * apart


def put(mesh, x, y, scale, index, mirror):
    foot = float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])
    kit.stand(mesh, at(x, y, foot - 2), scale, 0, index, mirror)


def stand():
    rnd = np.random.default_rng(19)
    bamboo, low = stems(), tufts()
    sides = [(-860, LEFT, -60, LOWEST, 100), (RIGHT, 2460, -60, LOWEST, 100)]
    behind = [(-860, 2460, -470, ROOF_BACK - 30, 84), (-860, LEFT, -160, -60, 84), (RIGHT, 2460, -160, -60, 84)]
    front = [(-860, 2460, LOWEST, 1990, 98)]
    for x0, x1, y0, y1, apart in sides + behind + front:
        for x, y in spots(rnd, x0, x1, y0, y1, apart):
            fits = [(mesh, tall) for mesh, tall in bamboo if y < LOWEST or not LEFT - 90 < x < RIGHT + 90 or y + GARDEN * -1 - (tall + 34) * 1.05 > CLEAR]
            # The paved way and the two lanterns stay in sight.
            if y > LOWEST - 1 and (abs(x - 800) < WAY_OUT or min(abs(x - at_x) for at_x, _ in LANTERNS) < 62):
                continue
            # Near the gravel's sides a stem leans out over it: keep the short ones there.
            if fits and rnd.random() < 0.86:
                mesh, _ = fits[rnd.integers(len(fits))]
                put(mesh, x, y, float(rnd.uniform(0.86, 1.05)), GRASS, bool(rnd.random() < 0.5))
            if rnd.random() < 0.5:
                put(low[rnd.integers(len(low))], x + rnd.uniform(-40, 40), y + rnd.uniform(10, 40), float(rnd.uniform(0.8, 1.3)), GRASS, bool(rnd.random() < 0.5))
    boulders(rnd)


def boulders(rnd):
    """Mossy stones on the forest floor, a little way off the gravel."""
    s = Built("boulders", 5)
    for x, y, r in ((-190, 210, 20), (-172, 236, 11), (-176, 700, 15), (1790, 340, 22), (1766, 366, 12), (1778, 880, 16), (-330, 980, 26), (1950, 620, 28),
                    (420, 1142, 15), (1128, 1150, 18), (1154, 1160, 10)):
        s.use(P.granite(int(rnd.integers(3)), 0.6)).ball(at(x, y, GARDEN + r * 0.2), r / 100, (1.15, 0.95, 0.8), 3, 0.30)
    s.done(THING)
