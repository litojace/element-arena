"""What stands past the court: willows on the bank, a reed cutter's hut on its
stilts with the boat tied up, the great stone frog, and trees far over the lake."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING
from kit import Shape, hue, timber
from noise import rgb

from game_view import place

from . import blades, frogs, plants
from . import palette as P
from .land import LAKE, on

HUT = (456, -146)
BOAT = (300, -186)
FROG = (1118, -34)
# px across, px down, how tall and how wide (units)
WILLOWS = (84, -46, 1.72, 1.04), (764, -50, 1.90, 1.08), (1408, -40, 1.28, 0.74), (1536, -50, 1.78, 0.98), (-196, -40, 1.30, 0.80), (-470, -50, 1.86, 1.08), (1872, -44, 1.45, 0.86), (2070, -52, 1.92, 1.06)


def willows():
    for k, (x, y, tall, wide) in enumerate(WILLOWS):
        wood, lean = plants.willow_wood(k + 1, tall)
        at = on(x, y)
        kit.stand(wood, at, index=THING)
        plants.willow_hair(f"willow-hair-{k}", at, 50 + k, tall, lean, wide)


def _wood(n=0):
    return timber(P.PLANKS[n % 3], P.PLANK_DARK, worn=0.4)


def _thatch(name, half, long, eave, ridge, seed):
    """A roof of reed laid in courses over both slopes, thick at the eaves.
    The ridge runs away from us, so its slopes fall to the left and the right."""
    r = np.random.default_rng(seed)
    roots, ways, shade = [], [], []
    for side in (-1, 1):
        slope = np.array([side * half, 0, eave - ridge])
        for c in range(11):
            n = 230
            u = c / 11 + r.uniform(0, 0.04, n)
            p = np.stack([np.zeros(n), r.uniform(-long, long, n), np.full(n, ridge + 0.115 - 0.004 * c)], -1) + slope * u[:, None]
            roots.append(p)
            ways.append(slope * 0.19 + np.stack([np.zeros(n), r.normal(0, 0.014, n), r.uniform(-0.01, 0.03, n)], -1))
            shade.append(np.clip(r.normal(0.55, 0.25, n), 0, 1))
    t = np.concatenate(shade)[:, None]
    colour = rgb(P.THATCH_DARK) * (1 - t) + rgb(P.THATCH) * t
    return blades.strips(name, np.concatenate(roots), np.concatenate(ways), np.full(len(t), 0.040), colour, 0.03, (1.08, 1.0, 0.92, 0.66), THING)


# The hut, in units: how high its deck stands, half its width, half its depth,
# how high its walls and its ridge are over the deck.
DECK, HALF, DEEP, EAVE, RIDGE = 0.46, 0.42, 0.40, 0.42, 0.94


def _platform(s):
    """Stilts, the deck on them with a landing before the door, a ladder down."""
    for px in (-0.62, -0.05, 0.62, 1.02):
        for py in (-0.74, 0.42):
            s.use(_wood(2)).tube([(px, py, -0.35), (px + 0.01, py, DECK)], [0.042, 0.036], 9)
    for k in range(20):
        s.use(_wood(k % 3)).box((-0.68 + k * 0.092, -0.16, DECK + 0.02 + 0.004 * (k % 2)), (0.085, 1.22 + 0.03 * (k % 3), 0.045), 0.008)
    s.use(_wood(0))
    for px in (0.78, 0.98):
        s.tube([(px, -0.84, -0.12), (px, -0.78, DECK + 0.12)], 0.022, 7)
    for k in range(4):
        s.tube([(0.78, -0.835 + 0.013 * k, 0.02 + 0.13 * k), (0.98, -0.835 + 0.013 * k, 0.02 + 0.13 * k)], 0.016, 6)


def _walls(s):
    """Split reed between posts, the gable over it, a doorway and a lit window."""
    front = -DEEP
    s.use(hue(P.THATCH, second=P.THATCH_DARK, wood=True, bump=0.8, worn=0.15))
    s.box((0, 0, DECK + EAVE / 2 + 0.03), (2 * HALF, 2 * DEEP, EAVE), 0.01)
    s.slab([(-HALF, DECK + EAVE), (HALF, DECK + EAVE), (0, DECK + RIDGE)], front, DEEP)
    s.use(_wood(2))
    for px in (-HALF, HALF):
        s.tube([(px, front, DECK), (px, front, DECK + EAVE + 0.04)], 0.032, 9)
    s.tube([(-HALF - 0.04, front - 0.01, DECK + EAVE), (HALF + 0.04, front - 0.01, DECK + EAVE)], 0.024, 8)
    s.use(hue(P.HOLLOW, worn=0)).box((-0.12, front - 0.004, DECK + 0.22), (0.24, 0.02, 0.38), 0.004)
    s.use(hue(P.LAMPLIGHT, glow=0.7, worn=0)).box((0.23, front - 0.004, DECK + 0.26), (0.15, 0.02, 0.15), 0.004)
    s.use(_wood(1))
    frames = ((-0.255, 0.03, 0.22, 0.42), (0.015, 0.03, 0.22, 0.42), (-0.12, 0.33, 0.425, 0.035))
    frames += ((0.23, 0.21, 0.345, 0.028), (0.23, 0.21, 0.178, 0.028), (0.145, 0.026, 0.26, 0.18), (0.315, 0.026, 0.26, 0.18), (0.23, 0.016, 0.26, 0.15))
    for px, wide, z, tall in frames:
        s.box((px, front - 0.018, DECK + z), (wide, 0.03, tall), 0.005)


def _roof(s):
    """What the thatch lies on, its barge boards, and the roll along the ridge."""
    long, out = DEEP + 0.13, HALF + 0.16
    low = DECK + RIDGE - (RIDGE - EAVE) * out / HALF
    s.use(hue(P.THATCH_DARK, second=P.PLANK_DARK, bump=0.6, worn=0))
    for side in (-1, 1):
        rows = [[(0, py, DECK + RIDGE + 0.03) for py in (-long, long)], [(side * out, py, low + 0.03) for py in (-long, long)]]
        s.sheet(rows).sheet([[(x, y, z - 0.06) for x, y, z in row] for row in rows])
        s.use(_wood(1)).tube([(side * (out + 0.02), -long - 0.01, low), (-side * 0.07, -long - 0.01, DECK + RIDGE + 0.12)], 0.026, 7)
        s.use(hue(P.THATCH_DARK, second=P.PLANK_DARK, bump=0.6, worn=0))
    s.use(hue(P.THATCH, second=P.THATCH_DARK, wood="y", bump=0.8, worn=0.3))
    s.tube([(0, -long - 0.03, DECK + RIDGE + 0.09), (0, 0, DECK + RIDGE + 0.075), (0, long + 0.03, DECK + RIDGE + 0.09)], [0.050, 0.058, 0.050], 10)
    return out, long, low


def hut():
    base = np.array([float(v) for v in place(*HUT, LAKE)])
    s = Shape("hut", 4)
    _platform(s)
    _walls(s)
    out, long, low = _roof(s)
    turn = -0.22
    kit.stand(s.mesh(), base, turn=turn, index=THING)
    reed = _thatch("thatch", out, long, low - DECK, RIDGE, 9)
    reed.location, reed.rotation_euler = base + [0, 0, DECK], (0, 0, turn)


def boat():
    """A flat boat beside the hut, its pole lying across it."""
    s = Shape("boat", 6)
    rows = []
    n = 25
    for u, z, w in ((1.0, 0.16, 1.0), (0.97, 0.05, 0.93), (0.86, -0.05, 0.72)):
        rows.append([((k / (n - 1) - 0.5) * 1.35 * u, -0.20 * w * math.sin(math.pi * (0.04 + 0.92 * k / (n - 1))) ** 0.62, z + 0.10 * abs(k / (n - 1) * 2 - 1) ** 3) for k in range(n)])
    mirror = lambda row: [(a, -b, c) for a, b, c in row]
    s.use(_wood(0)).sheet(rows[::-1]).sheet([mirror(r) for r in rows])
    inner = [[(a * 0.95, b * 0.86, c - 0.012) for a, b, c in rows[0]], [(a * 0.90, b * 0.78, c - 0.10) for a, b, c in rows[0]]]
    floor = [[(a * 0.90, b * 0.78 * v, c - 0.10) for a, b, c in rows[0]] for v in (1, 0, -1)]
    s.use(_wood(2)).sheet(inner).sheet([mirror(r) for r in inner][::-1]).sheet(floor)
    s.use(_wood(1)).sheet([rows[0], inner[0]]).sheet([mirror(inner[0]), mirror(rows[0])])
    for px in (-0.28, 0.24):
        s.box((px, 0, 0.12), (0.12, 0.34, 0.025), 0.006)
    s.tube([(-0.60, -0.14, 0.20), (0.75, 0.10, 0.23)], 0.014, 7)
    kit.stand(s.mesh(), tuple(float(v) for v in place(*BOAT, LAKE)), 1.0, -0.10, THING)


def keeper():
    """The great frog of the marsh, grown into its bank."""
    at = on(*FROG)
    frogs.frog((at[0], at[1], at[2] - 0.05), 1.75, 0.0, asleep=True, mossy=0.92)
    r = np.random.default_rng(12)
    n = 260
    x, y = FROG[0] + r.uniform(-62, 62, n), FROG[1] + 30 + r.uniform(-3, 4, n)
    up = np.full(n, on(FROG[0], FROG[1] + 24)[2] * 76)
    blades.grass("keeper-grass", x, np.minimum(y, 2), up, 13 * r.uniform(0.5, 1.2, n), P.GRASS, 13, 0.7, 2.4)


def far_shore():
    """The wood over the lake, row behind row, each paler in the mist."""
    r = np.random.default_rng(71)
    made = [plants.far_tree(k) for k in range(1, 5)]
    feet = []
    for row, (y, apart, big) in enumerate(((-288, 62, 0.62), (-338, 58, 0.90), (-396, 54, 1.15))):
        x = -840.0
        while x < 2440:
            gap = math.sin(x / 210 + row * 1.9) + 0.5 * math.sin(x / 83 + row)
            if gap > -0.1 - 0.7 * row:
                foot = y + float(r.uniform(-12, 12))
                feet.append((x, foot))
                a, b, c = (float(v) for v in place(x, foot, LAKE + 1))
                kit.stand(made[int(r.integers(4))], (a, b, c), big * float(r.uniform(0.75, 1.15)), float(r.uniform(0, 6)), GRASS)
            x += apart * float(r.uniform(0.6, 1.3))
    # Reeds along the water, so no tree rests on it like a ball.
    x, y = np.repeat(np.array(feet), 90, 0).T
    n = len(x)
    x, y = x + r.normal(0, 30, n), y + r.uniform(4, 20, n)
    blades.grass("far-reeds", x, y, np.full(n, LAKE), 24 * r.uniform(0.6, 1.3, n), P.GRASS, 72, 0.9, 3.0, (0.8, 0.9, 1.0, 1.1))


def stood():
    willows()
    hut()
    boat()
    keeper()
    far_shore()
