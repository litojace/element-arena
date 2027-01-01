"""The crowns of the Plaza's trees. We look down on them and they are small on
a phone, so each is a few great masses of leaves, lit on top and dark
underneath, with a gap or two that shows a limb. Rows of middle (x, y, z) and
half sizes, for plants/species.py; y is away from us."""
import math


def _set(r, places, wild=0.035):
    turn = r.choice((-1, 1))   # every other tree is the mirror of its kind
    return [(turn * x + r.uniform(-wild, wild), y + r.uniform(-wild, wild), z + r.uniform(-wild, wild) * 0.7,
             a * r.uniform(0.9, 1.1), b * r.uniform(0.92, 1.08), c * r.uniform(0.9, 1.1)) for x, y, z, a, b, c in places]


def broad(r):
    """An oak's: wide, heavy to one side, its top well over the rest and one
    with them: a part further back joins them."""
    return _set(r, ((0.05, 0.04, 0.90, 0.24, 0.20, 0.12), (-0.29, 0.00, 0.72, 0.20, 0.19, 0.11), (0.31, -0.02, 0.76, 0.19, 0.18, 0.11),
                    (-0.06, -0.21, 0.70, 0.19, 0.15, 0.09), (0.22, -0.20, 0.62, 0.13, 0.12, 0.07),
                    (0.00, 0.10, 0.77, 0.23, 0.15, 0.10)))


def round_(r):
    """A fruit tree's: small, a low cup with a cap."""
    return _set(r, ((-0.04, 0.05, 0.85, 0.25, 0.20, 0.12), (0.25, -0.02, 0.73, 0.21, 0.18, 0.12), (-0.27, -0.05, 0.70, 0.19, 0.18, 0.11),
                    (0.03, -0.22, 0.67, 0.18, 0.14, 0.09)))


def spread(r):
    """A cherry's: flat clouds one over the other, wider than any other."""
    return _set(r, ((0.03, 0.06, 0.92, 0.24, 0.20, 0.085), (-0.25, 0.04, 0.80, 0.22, 0.18, 0.075), (0.30, 0.02, 0.79, 0.20, 0.18, 0.075),
                    (-0.33, -0.12, 0.66, 0.15, 0.13, 0.060), (0.06, -0.20, 0.71, 0.21, 0.15, 0.070), (0.37, -0.15, 0.63, 0.12, 0.11, 0.055)))


def slim(r):
    """A birch's: small clouds climbing to a tip."""
    rows, turn = [], r.uniform(0, math.tau)
    for i, (z, k, d) in enumerate(((0.60, 0.15, 0.19), (0.67, 0.16, 0.18), (0.75, 0.16, 0.16), (0.83, 0.15, 0.12), (0.91, 0.13, 0.07), (0.99, 0.10, 0.01))):
        a = turn + i * 2.4
        rows.append((d * math.cos(a), d * 0.9 * math.sin(a), z, k, k, 0.075))
    return _set(r, rows, 0.02)
