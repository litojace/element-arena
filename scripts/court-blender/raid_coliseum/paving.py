"""A floor of broad squared slabs, laid in courses: where each one is, how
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


def _cuts(r, low, high, least, most):
    """Where joints fall from `low` to past `high`, each stretch of chance length."""
    out = [low]
    while out[-1] < high:
        out.append(out[-1] + float(r.uniform(least, most)))
    return np.array(out, F)


def ashlar(x, deep, seed=0, split=0.16):
    """Squared slabs laid in courses across the arena, over px across and px of
    real depth: courses of uneven depth, no joint running on from one course to
    the next; one slab in `split` has parted across its middle."""
    r = np.random.default_rng(seed)
    rows = _cuts(r, -260.0, 1700.0, 112, 168)
    j = np.clip(np.searchsorted(rows, deep.ravel(), side="right") - 1, 0, len(rows) - 2).reshape(deep.shape)
    i, edge, hx = (np.zeros(x.shape, F) for _ in range(3))
    for k in range(len(rows) - 1):
        cuts = _cuts(r, -420.0 + float(r.uniform(0, 160)), 2100.0, 150, 270)
        here = j == k
        if not here.any():
            continue
        at = x[here]
        n = np.clip(np.searchsorted(cuts, at, side="right") - 1, 0, len(cuts) - 2)
        a, b, name = cuts[n], cuts[n + 1], n.astype(F)
        parted = roll(name, F(k), seed + 11) < split
        half = (a + b) / 2
        a, b, name = np.where(parted & (at > half), half, a), np.where(parted & (at <= half), half, b), name + 0.5 * (parted & (at > half))
        i[here], edge[here], hx[here] = name, np.minimum(at - a, b - at), at - (a + b) / 2
    near, far = rows[j], rows[j + 1]
    return Slabs(i, j.astype(F), np.minimum(edge, np.minimum(deep - near, far - deep)).astype(F), hx, (deep - (near + far) / 2).astype(F))


def wheel(x, deep, at, rings, seed=0):
    """Wedges laid in rings round a middle (`at`, px): each ring is (from, to,
    how many). Same answer as `ashlar`, with how far out and round each point is."""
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
