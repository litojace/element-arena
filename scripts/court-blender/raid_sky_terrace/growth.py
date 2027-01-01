"""What grows in the joints of the stone round the floor: cushions of moss, dry
tufts, small ferns, and pebbles washed up against them."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan
from .columns import SQUASH, cells, height, middle, roll

FOOT = plan.SHELF["low"] + 2
# Where: x from, to, y from, to; and how far apart.
BEDS = ((-225, -34, 24, 880, 62), (1634, 1825, 24, 880, 62), (-190, 1790, -176, -20, 120))


def leaf(s, points, wide):
    """A blade through (x, y, up), running to a point."""
    n = len(points)
    rows = []
    for k, (x, y, up) in enumerate(points):
        half = wide * (1 - (k / (n - 1)) ** 2.2) + 0.15
        rows.append([at(x - half, y, up), at(x + half, y, up)])
    s.sheet(rows)


def tuft(s, r, x, y, size):
    s.use(P.leaf(2))
    for k in range(9):
        lean, tall, side = r.uniform(-0.9, 0.9), size * r.uniform(18, 33), r.uniform(-7, 7)
        leaf(s, [(x + side + lean * tall * t ** 1.7, y + 0.3 * side, FOOT - 3 + tall * t * (1 - 0.28 * abs(lean) * t)) for t in np.linspace(0, 1, 7)], 2.3)


def moss(s, r, x, y, size):
    s.use(P.leaf(0))
    for k in range(16):
        a, far, wide = r.uniform(0, 2 * math.pi), 17 * size * math.sqrt(r.random()), size * r.uniform(4, 9)
        s.round(x + 1.5 * far * math.cos(a), y + far * SQUASH * math.sin(a), [(wide, FOOT - 3), (wide * 0.92, FOOT + 0.4), (wide * 0.60, FOOT + 2.4), (wide * 0.2, FOOT + 3.0)], n=12)


def fern(s, r, x, y, size):
    """Seven fronds from one crown, feathered on both sides."""
    for k in range(7):
        a = math.pi * (0.06 + 0.88 * k / 6) + r.uniform(-0.1, 0.1)
        out, long = (math.cos(a), -0.35 * math.sin(a) + 0.25), size * r.uniform(30, 40)
        spine = [(x + out[0] * long * t, y + out[1] * long * SQUASH * t, FOOT + long * (1.35 * t - 0.95 * t * t) * (0.55 + 0.45 * math.sin(a))) for t in np.linspace(0, 1, 11)]
        s.use(P.leaf(1)).rod(spine, 0.9, 5)
        for i, (px, py, up) in enumerate(spine[2:-1]):
            reach = 9.5 * size * math.sin(math.pi * (0.22 + 0.72 * i / 8))
            for side in (-1, 1):
                tip = px + side * reach * abs(math.sin(a)) + out[0] * 5, py + side * reach * 0.5 * out[0], up + 2 - 2.5 * (side * out[0] > 0)
                leaf_ = [(px, py, up - 1.8), tip, (px, py, up + 1.8)]
                s.face(leaf_ if side < 0 else leaf_[::-1])


def pebbles(s, r, x, y, size):
    s.use(P.stone())
    for k in range(r.integers(2, 5)):
        s.ball(at(x + r.uniform(-20, 20), y + r.uniform(-9, 9), FOOT + 2), size * r.uniform(0.035, 0.085), n=2, rough=0.10)


def firm(x, y):
    """Whether all the ground round a spot is the camp's, none of it a column that goes down."""
    a, b = np.array([x, x - 30, x + 30, x, x]), np.array([y, y, y, y - 16, y + 16])
    _, i, j = cells(a, b)
    mx, my = middle(i, j)
    ups = [height("left", float(p), float(q) * SQUASH, float(c)) for p, q, c in zip(mx, my, roll(i, j, 3))]
    return all(up is not None and up > 0 for up in ups)


def spots():
    """On a joint, away from what stands there and from each other."""
    r = np.random.default_rng(21)
    kept = [*plan.KEPT, *((x, y, 46) for x, y, _ in plan.LAMPS), (plan.TENT["x"], -80, 185), (*plan.KETTLE, 105), (*plan.PACK, 70), (*plan.WOODPILE, 140)]
    for x, y, half, r_, turn in plan.LOGS:
        c, d = math.cos(math.radians(turn)), math.sin(math.radians(turn)) * SQUASH
        kept += [(x + t * half * c, y + t * half * d, 34) for t in np.linspace(-0.9, 0.9, 9)]
    out = []
    for x0, x1, y0, y1, apart in BEDS:
        x, y = r.uniform(x0, x1, 5000), r.uniform(y0, y1, 5000)
        good = cells(x, y)[0] < 3
        for a, b in zip(x[good], y[good]):
            if all(math.hypot(a - c, (b - d) / SQUASH) > far for c, d, far in kept) and all(math.hypot(a - c, b - d) > apart for c, d in out) and firm(a, b):
                out.append((float(a), float(b)))
    return sorted(out, key=lambda p: p[1])


def build():
    s, r = Built("growth"), np.random.default_rng(4)
    for k, (x, y) in enumerate(spots()):
        size = r.uniform(0.8, 1.15)
        # A frond never hangs over the floor: only low things grow at its edge.
        kind = 3 if -46 < x < 1646 and y > -16 else k % 5
        if kind in (0, 2, 3):
            moss(s, r, x, y, size)
        if kind in (1, 2):
            tuft(s, r, x, y - 4, size)
        if kind in (0, 4):
            fern(s, r, x, y - 3, size)
        if kind in (1, 3):
            pebbles(s, r, x + 14, y + 8, size)
    s.done()
