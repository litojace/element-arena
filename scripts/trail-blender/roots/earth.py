"""The hill cut open: the face of the cut with its beds, stones and amber, and
the back of the hole behind it."""
import numpy as np

import kit
import lamps
from kinds import THING
from kit import Shape, hue
from noise import fbm, smooth

from . import palette as P
from .cut import ROOF, SKYLINE, WEST, face, fall, high, hill, line, wall
from .wood import rootlets

F = np.float32
EAST = 20.5
TRUNK = 17.5  # where the big root leaves the roof: thin ones would only scribble on it
# Stones and amber in the cut's beds: (x, row, how big, amber).
BEDDED = ((1356, 246, 11, 0), (1412, 232, 16, 0), (1440, 254, 8, 0), (1500, 214, 20, 0), (1534, 232, 9, 0), (1604, 182, 15, 0), (1618, 262, 12, 0), (1690, 132, 21, 0), (1722, 150, 9, 0), (1812, 92, 17, 0),
          (1468, 262, 8, 1), (1566, 254, 13, 1), (1590, 268, 8, 1), (1698, 262, 15, 1), (1726, 280, 9, 1), (1838, 148, 11, 1), (1880, 70, 12, 0), (1660, 214, 10, 0))
# Amber at the back of the hole, by the only stop with a lamp: (x, row, size).
HOARD = ((1419, 356, 21), (1447, 374, 13), (1399, 382, 11), (1599, 360, 13), (1619, 378, 19), (1568, 384, 10))


def amber(power=0.52):
    return hue(P.AMBER, second=P.AMBER_DEEP, rough=0.15, glow=power, mottle=0.16, worn=0.25)


def bed():
    return kit.painted("cut-earth", P.EARTH, second=P.EARTH_DARK, strata=(P.EARTH_LIT, 3.4), mottle=0.24, grain=13, bump=0.9, worn=0.10, vary=0)


def stone(n=0):
    return hue((P.SLATE_DARK, P.SLATE)[n % 2], second=P.JOINT, mottle=0.2, grain=14, bump=0.6, worn=0.35)


def rough_sheet(name, x0, x1, low, high_, depth, seed, material, step=0.045, rows=70, push=0.34):
    """An upright sheet of broken earth between two heights, `depth(x)` away."""
    xs = np.arange(x0, x1, step, F)
    cols = len(xs)
    lo, hi = low(xs), np.maximum(high_(xs), low(xs) + 0.01)
    v = np.linspace(0, 1, rows, dtype=F)[:, None]
    z = lo[None] + (hi - lo)[None] * v
    lump = fbm((rows, cols), (6, (x1 - x0) / 0.7), seed, 5) - 0.5
    hold = np.minimum(1, np.minimum(v, 1 - v) * 9)
    y = depth(xs)[None] + lump * push * (0.3 + 0.7 * hold) + 0.10 * (1 - np.minimum(1, v * 8))
    co = np.stack([np.broadcast_to(xs, z.shape), y, z], -1).reshape(-1, 3)
    k = np.arange(rows - 1)[:, None] * cols + np.arange(cols - 1)[None]
    faces = np.stack([k, k + 1, k + cols + 1, k + cols], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh(name, co.astype(F), faces, material), (0, 0, 0), index=THING)


def cut_face():
    depth = lambda x: face(x)
    jag = lambda x: (np.interp(x, np.arange(12, 21, 0.11), np.random.default_rng(821).uniform(-0.05, 0.05, 82))).astype(F)
    low = lambda x: high(line(ROOF, x), face(x)).astype(F) + jag(x)
    top = lambda x: np.maximum(hill(x, face(x)), np.where(x > 18.2, high(-60, face(x)), 0)).astype(F)
    rough_sheet("cut", WEST, EAST, low, top, depth, 820, bed())
    # the dark topsoil under the turf
    soil = kit.painted("topsoil", P.TOPSOIL, second="#4c3530", mottle=0.2, grain=24, bump=0.8, worn=0, vary=0)
    rough_sheet("topsoil", WEST, 18.6, lambda x: top(x) - 0.17 + jag(x), top, lambda x: face(x) - 0.13, 822, soil, rows=12, push=0.10)
    s = Shape("bedded", 3)
    for i, (x, row, size, gem) in enumerate(BEDDED):
        y = float(face(x / 100)) - 0.12
        s.use(amber(0.52) if gem else stone(i)).ball((x / 100, y, float(high(row, y))), size / 100, (1.25, 0.8, 0.85), 2, 0.35)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    r = np.random.default_rng(823)
    xs = r.uniform(WEST + 0.2, 19.6, 74)
    xs = xs[xs < TRUNK]
    rootlets("roof-rootlets", [(float(x), float(face(x)) - 0.10, float(low(np.array([x]))[0])) for x in xs], 824)


def back(ground):
    """The hole's far wall, as far as the hall; amber in it, and its light."""
    rough_sheet("hole", 11.9, 19.9, lambda x: (fall(x) - 0.4).astype(F), lambda x: np.minimum(4.6 - 3.7 * smooth(18.6, 19.8, x), high(line(SKYLINE, x) + 40, wall(x))).astype(F), lambda x: wall(x).astype(F), 825, bed(), push=0.6)
    for x, row, size in HOARD:
        nugget(x / 100, float(wall(x / 100)) - 0.16, row, size)
    for x, power in ((14.20, 34), (15.98, 30)):
        y = float(wall(x)) - 0.75
        lamps.light((x, y, float(ground(x, y)) + 0.75), power, P.AMBER)


def nugget(x, y, row, size):
    s = Shape("nugget", int(x * 100) + size)
    s.use(amber()).ball((0, 0, 0), size / 100, (1.2, 0.8, 0.9), 2, 0.42)
    kit.stand(s.mesh(), (x, y, float(high(row, y))), index=THING)
