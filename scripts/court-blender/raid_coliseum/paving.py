"""A floor of broad slabs, no two alike, laid close: where each one is, how
far a point lies from its edge, and how worn it is there."""
from dataclasses import dataclass

import courtkit  # noqa: F401
import numpy as np

F = np.float32


def roll(i, j, k):
    """Chance, 0 to 1, that belongs to a slab (its cell) and a question `k`."""
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0].astype(F)


@dataclass
class Slabs:
    """For each point: the slab it lies on (its cell), how far off its edge is
    (px of ground), and where the point is from the slab's heart (px)."""
    i: np.ndarray
    j: np.ndarray
    edge: np.ndarray
    dx: np.ndarray
    dy: np.ndarray

    def chance(self, k):
        return roll(self.i, self.j, k)


def slabs(x, deep, wide, seed=0, loose=0.36):
    """Slabs about `wide` px across, over px across and px of real depth.
    `loose`: how far each strays from an even board."""
    u, v = x / wide, deep / wide
    row = np.floor(v)
    first = np.full(x.shape, 9.0, F)
    ni, nj, px, py = (np.zeros(x.shape, F) for _ in range(4))

    def heart(i, j):
        # Every other row stands half a slab along, as masons lay them.
        return i + 0.5 + 0.5 * (j % 2) + loose * 2 * (roll(i, j, seed) - 0.5), j + 0.5 + loose * 1.5 * (roll(i, j, seed + 5) - 0.5)

    cells = [(a, b) for b in (-2, -1, 0, 1, 2) for a in (-2, -1, 0, 1, 2)]
    column = lambda j: np.floor(u - 0.5 * (j % 2))
    for a, b in cells:
        j = row + b
        i = column(j) + a
        p, q = heart(i, j)
        d = np.hypot(p - u, q - v)
        near = d < first
        first = np.where(near, d, first)
        ni, nj, px, py = (np.where(near, new, old).astype(F) for new, old in ((i, ni), (j, nj), (p, px), (q, py)))
    edge = np.full(x.shape, 9.0, F)
    for a, b in cells:
        j = row + b
        i = column(j) + a
        p, q = heart(i, j)
        gx, gy = p - px, q - py
        far = np.hypot(gx, gy)
        other = far > 1e-4
        far = np.where(other, far, 1)
        off = ((p + px) / 2 - u) * gx / far + ((q + py) / 2 - v) * gy / far
        edge = np.where(other, np.minimum(edge, off), edge)
    return Slabs(ni, nj, edge * wide, (u - px) * wide, (v - py) * wide)


def wheel(x, deep, at, rings, seed=0):
    """Wedges laid in rings round a middle (`at`, px): each ring is (from, to,
    how many). Same answer as `slabs`, with how far out and round each point is."""
    dx, dy = x - at[0], deep - at[1]
    out, round_ = np.hypot(dx, dy), np.arctan2(dy, dx) / (2 * np.pi) + 0.5
    i, j, edge, hx, hy = (np.zeros(x.shape, F) for _ in range(5))
    for k, (r0, r1, many) in enumerate(rings):
        here = (out >= r0) & (out < r1)
        t = round_ * many + 0.37 * k
        wedge = np.floor(t)
        # The joints between wedges are not quite even.
        share = t - wedge
        side = np.minimum(share, 1 - share) / many * 2 * np.pi * np.maximum(out, 1)
        a = ((wedge + 0.5 - 0.37 * k) / many - 0.5) * 2 * np.pi
        middle = (r0 + r1) / 2
        for whole, new in ((i, -100.0 - k), (j, np.mod(wedge, many) + seed), (edge, np.minimum.reduce([side, out - r0, r1 - out])), (hx, dx - middle * np.cos(a)), (hy, dy - middle * np.sin(a))):
            whole[here] = new[here] if isinstance(new, np.ndarray) else new
    return Slabs(i, j, edge, hx, hy), out, round_


def either(where, a, b):
    """The slabs `a` where `where`, else `b`."""
    return Slabs(*(np.where(where, getattr(a, f), getattr(b, f)) for f in ("i", "j", "edge", "dx", "dy")))
