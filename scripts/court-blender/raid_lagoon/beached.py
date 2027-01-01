"""What lies about on the beach: a child's toy boat, bucket and spade, and what
the tide left by its pools."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at

from . import palette as P
from . import plan


def boat(s):
    """A toy of painted wood with one cream sail, set down on the sand."""
    x, y = plan.BOAT
    long, rows = 74, []
    for t in np.linspace(-1, 1, 17):
        half, lift = 27 * (1 - abs(t) ** 2.6) + 0.6, 9 * t * t
        rows.append([(x + long * t, y + half * math.sin(u * 1.3) * 0.65, lift + 25 * (1 - math.cos(u * 1.3))) for u in np.linspace(-1, 1, 11)])
    s.use(P.toy("#f0e4cd"))
    s.sheet([[at(*p) for p in row] for row in rows], both=True)
    deck = [(x + long * t * 0.95, 26 * (1 - abs(t) ** 2.6) * 0.9, 14 + 8 * t * t) for t in np.linspace(-1, 1, 13)]
    s.use(P.wood("#c08f5f"))
    s.sheet([[at(px, y - w * 0.65, up), at(px, y + w * 0.65, up)] for px, w, up in deck], both=True)
    s.use(P.toy())
    for side in (-1, 1):
        s.rod([(row[0][0], row[-1 if side > 0 else 0][1], row[0][2]) for row in rows], 2.6)
    s.use(P.wood("#9c744f"))
    s.rod([(x - 4, y, 12), (x + 2, y, 112)], 2.8)
    s.rod([(x - 2, y, 30), (x + 54, y + 4, 32)], 2)
    s.use(P.cloth())
    sail = [[(x + 1 + 52 * (1 - v) * u, y + 2 + 9 * math.sin(math.pi * u) * (1 - v), 34 + 72 * v) for u in np.linspace(0, 1, 8)] for v in np.linspace(0, 1, 9)]
    s.sheet([[at(*p) for p in row] for row in sail], both=True)


def bucket(s):
    """As wide and as tall as the towers that came out of it."""
    x, y = plan.BUCKET
    s.use(P.toy())
    s.round(x, y, ((0, 0), (32, 0), (34, 3), (44, 74), (48, 75), (48, 84), (44, 84), (42, 76), (31, 12), (0, 12)), 48)
    s.use(P.toy("#f0e4cd"))
    s.ring(x, y, 52, 41.5, 2.4, 48)
    s.rod([(x + 47 * math.cos(t), y + 30 * math.sin(t) + 6, 78 - 22 * math.sin(t)) for t in np.linspace(0, math.pi, 15)], 2.2)


def spade(s):
    (x0, y0), (x1, y1) = plan.SPADE
    s.use(P.wood("#c9a06c"))
    s.rod([(x0 + 40, y0 - 9, 7), (x1, y1, 9)], 5)
    s.use(P.toy())
    s.rod([(x1 - 2, y1 - 15, 9), (x1 + 4, y1 + 14, 9)], 5.5)
    way = np.array([x1 - x0, (y1 - y0) / 0.65]) / math.hypot(x1 - x0, (y1 - y0) / 0.65)
    rows = []
    for t in np.linspace(0, 1, 11):
        half = 23 * min(1, math.sqrt(max(0.0, 1 - (1 - t / 0.35) ** 2)) if t < 0.35 else 1) * (1 if t < 0.9 else 0.9)
        rows.append([(x0 + 62 * t * way[0] - u * half * way[1], y0 + (62 * t * way[1] + u * half * way[0]) * 0.65, 5 + 5 * u * u) for u in np.linspace(-1, 1, 7)])
    s.sheet([[at(*p) for p in row] for row in rows], both=True)


def starfish(s, x, y, wide, tone, turn):
    s.use(P.shell(tone))
    for k in range(5):
        a = turn + math.tau * k / 5
        s.tube([at(x, y, 3), at(x + wide * 0.55 * math.cos(a), y + wide * 0.36 * math.sin(a), 3), at(x + wide * math.cos(a), y + wide * 0.65 * math.sin(a), 1.5)],
               [wide / 100 * 0.26, wide / 100 * 0.19, wide / 100 * 0.05], 9)


def scallop(s, x, y, wide, tone):
    """A shell lying on the sand, its fan toward us."""
    s.use(P.shell(tone))
    for k in range(7):
        a = math.radians(-66 + 22 * k)
        s.tube([at(x, y - wide * 0.4, 2), at(x + wide * math.sin(a), y - wide * 0.4 + wide * 0.65 * math.cos(a), 3)], [0.01, wide / 100 * 0.2], 8)


def weed(s, x, y, long, seed):
    """A strand the tide let go."""
    r = np.random.default_rng(seed)
    s.use(P.weed())
    for _ in range(3):
        a, bend = r.uniform(-0.5, 0.5), r.uniform(4, 9)
        t = np.linspace(0, 1, 12)
        s.rod([(x + long * (v - 0.5), y + long * (v - 0.5) * a * 0.65 + bend * math.sin(v * 7 + a * 5), 2.2) for v in t], 1.9)


def strewn(s):
    """A few finds by each pool, one of them in its shallows."""
    tones = "#e9a98c", "#f3dccb", "#d9b8c4", "#f0e2c8"
    r = np.random.default_rng(5)
    for i, (x, y, a, b) in enumerate(plan.POOLS):
        starfish(s, x + a * 1.12, y + b * 0.66, 15, tones[2 * (i % 2)], 0.5 + i)
        scallop(s, x - a * 0.98, y + b * 1.02, 12, tones[1 + 2 * (i % 2)])
        weed(s, x - a * 0.2, y + b * 1.42, 52, i)
        for _ in range(9):
            t, far = r.uniform(0, math.tau), r.uniform(1.18, 1.5)
            s.use(P.shell(("#cfc3ac", "#b5a790", "#ddd3c2")[int(r.integers(3))]))
            s.ball(at(x + a * far * math.cos(t), y + b * far * math.sin(t), 2), float(r.uniform(0.022, 0.05)), (1.25, 1, 0.7))


def build():
    s = Built("beached")
    boat(s)
    bucket(s)
    spade(s)
    strewn(s)
    s.done()
