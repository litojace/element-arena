"""What stands past the court: willows on the bank, a reed cutter's hut on its
stilts with the boat tied up, the great stone frog, and trees far over the lake."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING
from kit import Shape, hue, timber

from game_view import place

from . import blades, frogs, plants
from . import palette as P
from .land import LAKE, on

HUT = (392, -128)
FROG = (1118, -26)
# px across, px down, how tall (units)
WILLOWS = (118, -44, 1.55), (742, -48, 1.75), (1440, -42, 1.62), (-250, -46, 1.7), (-560, -40, 1.5), (1790, -48, 1.75), (2140, -42, 1.55)


def willows():
    for k, (x, y, tall) in enumerate(WILLOWS):
        wood, lean = plants.willow_wood(k + 1, tall)
        at = on(x, y)
        kit.stand(wood, at, index=THING)
        plants.willow_hair(f"willow-hair-{k}", at, 50 + k, tall, lean, 0.92)


def _wood(n=0):
    return timber(P.PLANKS[n % 3], P.PLANK_DARK, worn=0.4)


def _thatch(name, at, half, deep, eave, ridge, seed):
    """A roof of reed laid in courses, thick at the eaves, over both slopes."""
    r = np.random.default_rng(seed)
    x0, y0, z0 = at
    roots, ways, shade = [], [], []
    slope = np.array([0, -deep, eave - ridge])
    for side in (1, -1):
        for c in range(9):
            u = c / 9
            n = 210
            x = r.uniform(-half, half, n) * (1 + 0.03 * c / 9)
            p = np.stack([x, np.full(n, 0.0), np.full(n, ridge + 0.06 - 0.012 * c)], -1) + slope * [1, side, 1] * (u + r.uniform(0, 0.05, n))[:, None]
            w = slope * [1, side, 1] * 0.23 + np.stack([r.normal(0, 0.012, n), np.zeros(n), r.uniform(-0.01, 0.03, n)], -1)
            roots.append(p + [x0, y0, z0]), ways.append(w), shade.append(np.clip(r.normal(0.55, 0.25, n), 0, 1))
    t = np.concatenate(shade)[:, None]
    colour = kit.np.array(blades.rgb(P.THATCH_DARK)) * (1 - t) + blades.rgb(P.THATCH) * t
    blades.strips(name, np.concatenate(roots), np.concatenate(ways), np.full(len(t), 0.034), colour, 0.03, (1.08, 1.0, 0.92, 0.70), THING)


def hut():
    x, y = HUT
    base = np.array([float(v) for v in place(x, y, LAKE)])
    s = Shape("hut", 4)
    deck, half, deep = 0.44, 0.52, 0.36
    # Stilts, the deck on them and a landing to one side.
    for px in (-0.72, -0.25, 0.25, 0.72, 1.12):
        for py in (-0.52, 0.40):
            s.use(_wood(2)).tube([(px, py, -0.35), (px + 0.01, py, deck)], [0.042, 0.036], 9)
    for k in range(24):
        s.use(_wood(k % 3)).box((-0.80 + k * 0.088, -0.06, deck + 0.02 + 0.004 * (k % 2)), (0.082, 1.02 + 0.03 * (k % 3), 0.04), 0.008)
    # Walls of split reed between posts, a doorway with its cloth, a window.
    s.use(hue(P.THATCH_DARK, second=P.PLANK_DARK, wood=True, bump=0.8, worn=0.2)).box((0, 0.02, deck + 0.29), (2 * half, 2 * deep, 0.52), 0.01)
    for px in (-half, half):
        for py in (-deep, deep):
            s.use(_wood(2)).tube([(px, 0.02 + py, deck), (px, 0.02 + py, deck + 0.58)], 0.034, 9)
    front = 0.02 - deep
    s.use(hue(P.HOLLOW, worn=0)).box((-0.14, front - 0.004, deck + 0.24), (0.26, 0.02, 0.42), 0.004)
    s.use(_wood(1))
    for px, wide, z, tall in ((-0.29, 0.035, 0.24, 0.46), (0.01, 0.035, 0.24, 0.46), (-0.14, 0.36, 0.475, 0.04)):
        s.box((px, front - 0.018, deck + z), (wide, 0.03, tall), 0.006)
    s.use(hue("#ffd98a", glow=0.7, worn=0)).box((0.27, front - 0.004, deck + 0.31), (0.19, 0.02, 0.17), 0.004)
    s.use(_wood(1))
    for px, wide, z, tall in ((0.27, 0.25, 0.40, 0.03), (0.27, 0.25, 0.22, 0.03), (0.16, 0.03, 0.31, 0.2), (0.38, 0.03, 0.31, 0.2), (0.27, 0.018, 0.31, 0.18)):
        s.box((px, front - 0.018, deck + z), (wide, 0.03, tall), 0.005)
    # A cutter's things: sheaves of reed against the wall, a ladder down.
    s.use(hue(P.THATCH, second=P.THATCH_DARK, wood=True, bump=0.6, worn=0.2))
    for dx, lean in ((0.66, 0.02), (0.80, -0.03), (0.73, 0.05)):
        s.lathe([(0.075, 0), (0.045, 0.16), (0.085, 0.40)], 12, (dx, -0.20 - lean, deck + 0.04))
    s.use(_wood(0))
    for px in (0.94, 1.12):
        s.tube([(px, -0.60, -0.10), (px, -0.52, deck + 0.10)], 0.022, 7)
    for k in range(4):
        s.tube([(0.94, -0.59 + 0.02 * k, 0.02 + 0.13 * k), (1.12, -0.59 + 0.02 * k, 0.02 + 0.13 * k)], 0.016, 6)
    # The gables under the roof.
    s.use(hue(P.THATCH_DARK, second=P.PLANK_DARK, wood=True, worn=0.1))
    s.slab([(-half, deck + 0.54), (half, deck + 0.54), (half, deck + 0.90), (-half, deck + 0.90)], -0.02, 0.06)
    s.use(hue(P.THATCH_DARK, second=P.PLANK_DARK, bump=0.6, worn=0))
    for side in (-1, 1):
        s.sheet([[(px, 0.02, deck + 1.02) for px in (-half - 0.10, half + 0.10)], [(px, 0.02 + side * 0.60, deck + 0.46) for px in (-half - 0.10, half + 0.10)]])
    kit.stand(s.mesh(), base, index=THING)
    _thatch("thatch", base + [0, 0.02, deck], half + 0.14, 0.60, 0.48, 1.03, 9)
    cap = Shape("ridge", 5).use(hue(P.THATCH, second=P.THATCH_DARK, wood=True, bump=0.8, worn=0.3))
    cap.tube([(-half - 0.17, 0.02, deck + 1.07), (0, 0.02, deck + 1.05), (half + 0.17, 0.02, deck + 1.07)], [0.050, 0.060, 0.050], 10)
    cap.use(_wood(2))
    for px in (-0.45, -0.15, 0.15, 0.45):
        cap.tube([(px - 0.05, -0.12, deck + 1.0), (px + 0.03, 0.02, deck + 1.13), (px + 0.03, 0.14, deck + 1.0)], 0.014, 6)
    kit.stand(cap.mesh(), base, index=THING)


def boat():
    """A flat reed boat, tied to the landing, its pole across it."""
    x, y = HUT[0] + 178, HUT[1] + 24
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
    kit.stand(s.mesh(), tuple(float(v) for v in place(x, y, LAKE)), 1.0, -0.10, THING)


def keeper():
    """The great frog of the marsh, grown into its bank."""
    at = on(*FROG)
    frogs.frog((at[0], at[1], at[2] - 0.05), 1.75, 0.0, asleep=False, mossy=0.80)
    r = np.random.default_rng(12)
    n = 260
    x, y = FROG[0] + r.uniform(-62, 62, n), FROG[1] + 30 + r.uniform(-3, 4, n)
    up = np.full(n, on(FROG[0], FROG[1] + 24)[2] * 76)
    blades.grass("keeper-grass", x, np.minimum(y, 2), up, 13 * r.uniform(0.5, 1.2, n), P.GRASS, 13, 0.7, 2.4)


def far_shore():
    """Trees over the lake, row behind row, each paler in the mist."""
    r = np.random.default_rng(71)
    made = [plants.far_tree(k) for k in range(1, 5)]
    for row, (y, apart, big) in enumerate(((-268, 78, 0.82), (-330, 64, 0.95), (-392, 58, 1.1))):
        x = -840.0
        while x < 2440:
            gap = math.sin(x / 210 + row * 1.9) + 0.5 * math.sin(x / 83 + row)
            if gap > -0.25 - 0.4 * row:
                a, b, c = (float(v) for v in place(x, y + float(r.uniform(-12, 12)), LAKE + 1))
                kit.stand(made[int(r.integers(4))], (a, b, c), big * float(r.uniform(0.75, 1.15)), float(r.uniform(0, 6)), GRASS)
            x += apart * float(r.uniform(0.6, 1.3))


def stood():
    willows()
    hut()
    boat()
    keeper()
    far_shore()
