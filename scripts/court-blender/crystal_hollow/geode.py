"""The hollow's landmark: a geode taller than a house that split in two. Its
halves lean apart on the ledge, crystals inside, teal round the hollow and
clear toward its heart; other crystals stand along the ledge beside it."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from rock import sheet

import world_noise as wn
from game_view import place

from . import palette as P
from .crystals import Cluster, bunch
from .ground import LEDGE

F = np.float32
AT = (800, -74)
# Its halves: how far across from its middle (units), how wide, how tall, which
# way the open side is turned, its seed.
HALVES = ((-0.64, 0.66, 0.80, 0.34, 1), (0.62, 0.56, 0.66, -0.40, 2))
# Crystals along the ledge: x, y, how tall (drawn px), hue, and a second hue.
BUNCHES = ((-690, -72, 118, P.TEAL, None), (-420, -78, 142, P.VIOLET, None), (-170, -66, 86, P.AMBER, None), (140, -74, 136, P.TEAL, P.BLUE), (452, -80, 84, P.BLUE, None),
           (1130, -78, 88, P.TEAL, None), (1452, -72, 140, P.VIOLET, P.BLUE), (1760, -66, 92, P.AMBER, None), (2060, -76, 132, P.TEAL, None), (2320, -70, 104, P.BLUE, None))


def _bowl(name, cx, cy, cz, a, b, turn, seed):
    """Half a hollow stone, its open side toward us: the rough outside, the
    banded rim it broke along, and the inside."""
    around = np.linspace(0, math.tau, 150, endpoint=False, dtype=F)
    # From the back of the outside, over the rim, to the back of the inside.
    steps = [(math.sin(q) * 1.0, math.cos(q) * 0.62, 0) for q in np.linspace(0.05, math.pi / 2, 16)]
    steps += [(r, -0.004, 1 + k) for k, r in enumerate((0.965, 0.93, 0.90, 0.875, 0.85, 0.825))]
    steps += [(math.sin(q) * 0.815, math.cos(q) * 0.44, 9) for q in np.linspace(math.pi / 2, 0.05, 14)]
    shell = [P.SLATE.tones[1]] + ["#8d86ac", "#d8d3ea", "#6fb9bd", "#d8f2ee", "#3f97a2", "#8fe0da"]
    x, y, z, c = [], [], [], []
    rough = wn.at(np.cos(around) * 2 + seed * 9, np.sin(around) * 2 + 5, 1.0, 980 + seed, 4) - 0.5
    for r, back, kind in steps:
        k = r * (1 + 0.26 * rough * (0.6 + 0.4 * (kind != 0)))
        u, w = a * k * np.cos(around), b * k * np.sin(around)
        d = back * a
        x.append(cx + u * math.cos(turn) + d * math.sin(turn) * -1)
        y.append(cy + u * math.sin(turn) + d * math.cos(turn))
        z.append(cz + w)
        tone = rgb(shell[kind]) if kind < 9 else mix(rgb(P.TEAL.mid), rgb(P.TEAL.deep), 0.35)
        grit = wn.at(u * 6 + seed, w * 6 + back * 9, 1.0, 985, 4)
        c.append(tone * (0.78 + 0.44 * grit)[:, None])
    return sheet(name, *(np.stack(v) for v in (x, y, z, c)), around=True)


def _inside(name, cx, cy, cz, a, b, turn, seed):
    """Crystals grown from its walls toward its heart."""
    r, c = np.random.default_rng(seed), Cluster(name, seed)
    for ring, many, long in ((0.78, 34, 0.20), (0.66, 30, 0.24), (0.52, 26, 0.26), (0.37, 20, 0.26), (0.22, 12, 0.24), (0.07, 5, 0.22)):
        for k in range(many):
            q = (k + float(r.uniform(-0.3, 0.3))) / many * math.tau
            u, w = a * ring * math.cos(q), b * ring * math.sin(q)
            back = 0.40 * a * math.sqrt(max(0, 1 - (ring / 0.82) ** 2))
            root = np.array([cx + u * math.cos(turn) - back * math.sin(turn), cy + u * math.sin(turn) + back * math.cos(turn), cz + w])
            way = np.array([-math.cos(q) * ring * 0.9 + math.sin(turn) * 0.7, -1.0, -math.sin(q) * ring * 0.9 + 0.25])
            c.grow(root, way, float(r.uniform(0.060, 0.105)) * a / 0.6, long * float(r.uniform(0.8, 1.4)) * a, P.TEAL if ring > 0.45 else P.BLUE)
    c.stand(0.55)


def geode():
    x, y = AT
    for k, (off, a, b, turn, seed) in enumerate(HALVES):
        cx, cy, floor = (float(v) for v in place(x, y, LEDGE))
        cx, cz = cx + off, floor + b * 0.86
        _bowl(f"geode-{k}", cx, cy, cz, a, b, turn, seed)
        _inside(f"geode-{k}-grown", cx, cy, cz, a, b, turn, seed + 90)
    # Pieces of its shell, where it fell apart.
    s = kit.Shape("shell")
    s.use(kit.hue(P.SLATE.tones[1], second=P.SLATE.tones[3], grain=14, bump=0.4, worn=0.3, vary=0))
    r = np.random.default_rng(4)
    for k in range(16):
        a, b, c = place(x + float(r.uniform(-140, 140)), y + float(r.uniform(12, 30)), LEDGE)
        s.ball((float(a), float(b), float(c)), float(r.uniform(0.03, 0.09)), (1.3, 1, 0.8), 2, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def along_the_ledge():
    for k, (x, y, tall, hue, second) in enumerate(BUNCHES):
        bunch(f"ledge-{k}", x, y, LEDGE, tall, hue, 200 + k, 11, second=second)
