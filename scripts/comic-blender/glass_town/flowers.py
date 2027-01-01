"""Blossoms with five round petals, and the leaves they are heaped with."""
import math

import trailkit  # noqa: F401
from kit import hue
from mathutils import Matrix, Vector

PETALS = ("#f08fa8", "#fff4e4", "#b48fe0", "#ffcf4a", "#f59a80")


def blossom(s, at, r, out, col):
    """One flower facing `out`."""
    kept = s.m.copy()
    turn = Vector(out).to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(s.rnd.uniform(0, 6.3), 4, "Z")
    s.m = kept @ Matrix.Translation(Vector(at)) @ turn
    s.use(hue(col, second=col, mottle=0.10, bump=0.05, worn=0, vary=0))
    for i in range(5):
        a = i * math.tau / 5
        s.ball((0.56 * r * math.cos(a), 0.56 * r * math.sin(a), 0.10 * r), 0.46 * r, (1, 1, 0.32), 2)
    s.use(hue("#f0b23c", second="#ffd977", worn=0, vary=0)).ball((0, 0, 0.22 * r), 0.24 * r, (1, 1, 0.7), 2)
    s.m = kept


def leaf(s, at, long, out, col="#4f9148"):
    kept = s.m.copy()
    s.m = kept @ Matrix.Translation(Vector(at)) @ Vector(out).to_track_quat("X", "Z").to_matrix().to_4x4()
    s.use(hue(col, second="#7fb85a", mottle=0.14, bump=0.05, worn=0, vary=0.04))
    rows = [[(long * u, side * 0.24 * long * math.sin(math.pi * min(1, 0.08 + 0.92 * u)) ** 0.8, -0.22 * long * u * u + abs(side) * 0.05 * long) for side in (-1, 0, 1)] for u in [k / 7 for k in range(8)]]
    s.sheet(rows)
    s.m = kept


def heap(s, box, many, r, facing=(0, -1, 0.5), leaves=0.7):
    """Flowers and leaves over a box (from, to on each axis), toward us."""
    rnd = s.rnd
    spot = lambda: [rnd.uniform(a, b) for a, b in box]
    way = lambda k: [f + rnd.uniform(-k, k) for f in facing]
    for _ in range(round(many * leaves)):
        leaf(s, spot(), r * rnd.uniform(2.0, 3.0), way(1.0), ("#4f9148", "#3f7c44", "#6aa850")[rnd.randrange(3)])
    for i in range(many):
        x, y, z = spot()
        blossom(s, (x, y - r * 0.6, z), r * rnd.uniform(0.8, 1.15), way(0.45), PETALS[i % len(PETALS)])
