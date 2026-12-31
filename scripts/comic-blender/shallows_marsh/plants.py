"""What grows in the marsh: clumps of reed with their brown heads, and the
seedlings somebody set out in clay pots. Each is one unit tall."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kit import TAU, hue

GREENS = ("#6f9a48", "#8db556", "#557f45", "#a9c468")


def leaf(s, foot, way, tall, lean, wide):
    """A reed's leaf: folded along its middle, widest a third of the way up,
    bending over under its own weight."""
    ca, sa = math.cos(way), math.sin(way)
    rows = []
    for u in np.linspace(0, 1, 9):
        out, up = lean * tall * u ** 2.3, tall * (u - 0.32 * lean * u ** 3)
        half = wide * (0.55 + 1.35 * u) * (1 - u ** 2.6) + 0.0012
        x, y = foot[0] + ca * out, foot[1] + sa * out
        rows.append([(x - half, y, up), (x, y - half * 0.45, up - half * 0.1), (x + half, y, up)])
    s.sheet(rows, both=True)


def head(s, stem):
    """A cattail on its stem, its bare tip above it."""
    s.use(hue("#8a6038", second="#5a4028", grain=70, mottle=0.2, worn=0.1, vary=0))
    ends = ((0.785, 0.008), (0.790, 0.017), (0.800, 0.023), (0.82, 0.026), (0.93, 0.026), (0.950, 0.023), (0.960, 0.017), (0.966, 0.006))
    s.tube([stem(u) for u, _ in ends], [r for _, r in ends], 14)


def reeds(seed):
    """A clump: leaves leaning out all round, taller in the middle, and three
    to five heads among them."""
    s = kit.Shape("marsh-reeds", seed)
    r = s.rnd
    greens = [hue(c, worn=0, mottle=0.12, vary=0) for c in GREENS]
    for i in range(64):
        way = i * 2.399 + r.uniform(-0.3, 0.3)
        out = (i / 64) ** 0.6
        foot = (0.17 * out * math.cos(way), 0.12 * out * math.sin(way))
        s.use(greens[r.choice((0, 0, 1, 2, 2, 3))])
        leaf(s, foot, way, (1.0 - 0.52 * out) * r.uniform(0.84, 1.04), 0.10 + 0.62 * out * r.uniform(0.7, 1.2), 0.0105)
    for i in range(26):  # short ones round its foot
        way = i * 2.399 + r.uniform(-0.3, 0.3)
        s.use(greens[r.choice((0, 2, 2, 3))])
        leaf(s, (0.18 * math.cos(way), 0.13 * math.sin(way)), way, r.uniform(0.12, 0.26), r.uniform(0.7, 1.1), 0.0085)
    for i in range(3 + seed % 3):
        many = 3 + seed % 3
        x, y, lean, tall = (i / (many - 1) - 0.5) * 0.24, -0.05 + r.uniform(-0.03, 0.03), r.uniform(-0.09, 0.09), r.uniform(0.72, 0.98)
        stem = lambda u: (x + lean * u ** 1.6, y, tall * u)
        s.use(greens[1]).tube([stem(u) for u in np.linspace(0, 1, 7)], [0.0085] * 6 + [0.003], 7)
        head(s, stem)
    return s.mesh()


def clumps(p, spots):
    """Clumps of reed on a Place: across, the row each foot shows on, how tall
    it shows (the picture's units)."""
    for i, (u, row, tall) in enumerate(spots):
        away = p.camera.away_at(row)
        p.stand(reeds, i, u, away, tall * away / p.camera.focal, (0.0, 0.7, -0.5, 0.3)[i % 4], sink=0.02)


def clay(n=0):
    return hue(("#d98a62", "#cf7f5a")[n % 2], second="#b0664a", mottle=0.16, grain=26, bump=0.35, worn=0.5, vary=0)


FACES_US = 0.75  # how far a leaf's near edge hangs under its far one


def seed_leaf(s, at, way, long, lift):
    """A round first leaf, cupped, with its rib, its face turned a little
    toward us."""
    ca, sa = math.cos(way), math.sin(way)
    rows = []
    for u in np.linspace(0, 1, 10):
        half = long * 0.46 * math.sin(math.pi * min(1, u * 0.96 + 0.02)) ** 0.75
        mid = (at[0] + ca * long * u, at[1] + sa * long * u, at[2] + lift * math.sin(u * 1.9))
        rows.append([(mid[0] - sa * half * v, mid[1] + ca * half * v * 0.9, mid[2] + 0.30 * half * abs(v) ** 1.6 + FACES_US * ca * half * v) for v in np.linspace(-1, 1, 7)])
    s.use(hue("#8ec95c", second="#b4dc78", mottle=0.14, grain=10, worn=0.2, vary=0)).sheet(rows, both=True)
    s.use(hue("#c9e795", worn=0, vary=0)).tube([row[3] for row in rows[:-1]], [0.007] * 8 + [0.002], 5)


def potted(seed):
    """A clay pot a little out of true, earth in it, a stem with two leaves and
    a third just opening."""
    s = kit.Shape("potted-seedling", seed)
    r = s.rnd
    s.move((0, 0, 0), (r.uniform(-0.04, 0.04), (0.06, -0.05, 0.08, -0.07)[seed % 4], 0))
    s.use(clay(seed)).lathe([(0.0, 0.0), (0.150, 0.0), (0.158, 0.012), (0.205, 0.285), (0.236, 0.292), (0.242, 0.304), (0.246, 0.392), (0.238, 0.404), (0.218, 0.404), (0.210, 0.350)], 36, close=False)
    s.use(hue("#54382a", second="#3d281f", grain=50, bump=0.9, worn=0, vary=0)).lathe([(0.212, 0.366), (0.10, 0.380), (0.0, 0.384)], 28, close=False)
    for _ in range(9):
        a, q = r.uniform(0, TAU), r.uniform(0.05, 0.17)
        s.ball((q * math.cos(a), q * math.sin(a), 0.380), r.uniform(0.012, 0.026), (1.2, 1, 0.7), 1, 0.3)
    bow = (0.05, -0.04, 0.03, -0.055)[seed % 4]
    top = (bow * math.sin(2.9), 0, 0.80)
    s.use(hue("#7fb355", second="#9cc96a", worn=0, vary=0)).tube([(bow * math.sin(u * 2.9), 0, 0.37 + 0.43 * u) for u in np.linspace(0, 1, 12)], np.linspace(0.022, 0.014, 12), 10)
    seed_leaf(s, top, math.pi - 0.25, 0.36, 0.13)
    seed_leaf(s, top, -0.30, 0.34, 0.11)
    seed_leaf(s, (top[0], top[1], top[2] - 0.005), 1.9, 0.15, 0.17)
    return s.mesh()
