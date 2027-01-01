"""Where every cobble of the Plaza's paths lies: big ones first, smaller ones
fitted into what is left, as a mason lays them. Worked out once for the whole
map, so any window of it shows the same stones."""
import functools

import numpy as np
from scipy.spatial import ConvexHull, cKDTree

from . import garden

FLAT = 0.74                       # a stone's depth to its width, as we see it
SIZES = ((14.4, 0.16), (11.2, 0.40), (8.6, 1.0))   # half widths, and how eagerly each is laid
EDGE, GONE = 12, 0.22             # near a path's edge stones are missing here and there


def _spots(where, r):
    """Middles and half widths, as many as find room. Depth is stretched to
    the stones' own round measure."""
    pts = [np.array(p["pts"], float) for p in where.layout["paths"]] + [np.array([(l["x"] + sx * l["rx"], l["y"] + sy * l["ry"]) for sx in (-1, 1) for sy in (-1, 1)]) for l in where.layout["landings"]]
    laid, size = np.empty((0, 2)), np.empty(0)
    for half, eager in SIZES:
        tried = []
        for box in pts:
            lo, hi = box.min(0) - 70, box.max(0) + 70
            n = int((hi - lo).prod() / half ** 2 * 7 * eager)
            tried.append(r.uniform(lo, hi, (n, 2)))
        tried = np.concatenate(tried)
        tried = tried[where.path(*tried.T) < 30] / (1, FLAT)
        tree, near = (cKDTree(laid), size) if len(laid) else (None, None)
        if tree is not None:
            for reach in np.unique(near):
                other = cKDTree(laid[near == reach])
                tried = tried[other.query(tried)[0] > (half + reach) * 0.94]
        own, kept = cKDTree(tried), np.ones(len(tried), bool)
        for i, by in enumerate(own.query_ball_point(tried, 2 * half * 0.94)):
            if kept[i]:
                kept[[j for j in by if j > i]] = False
        laid, size = np.concatenate([laid, tried[kept]]), np.concatenate([size, np.full(kept.sum(), half)])
    return laid, size


def _cells(points, half):
    """Each point's share of the ground, bigger for a bigger stone (a power
    diagram: the lower side of a hull one dimension up)."""
    hull = ConvexHull(np.column_stack([points, (points ** 2).sum(1) - half ** 2]))
    eq = hull.equations[hull.equations[:, 2] < -1e-9]
    faces = hull.simplices[hull.equations[:, 2] < -1e-9]
    corner = -eq[:, :2] / eq[:, 2:3] / 2
    round_ = [[] for _ in points]
    for f, simplex in enumerate(faces):
        for i in simplex:
            round_[i].append(f)
    for i, fs in enumerate(round_):
        if len(fs) > 2:
            ring = corner[fs]
            yield i, ring[np.argsort(np.arctan2(*(ring - ring.mean(0)).T[::-1]))]


@functools.lru_cache(maxsize=1)
def laid(where):
    """All the stones, as (outline in px, half width)."""
    r = np.random.default_rng(31)
    points, half = _spots(where, r)
    square, stones = where.layout["square"]["rx"] + 19, []
    gap = where.path(points[:, 0], points[:, 1] * FLAT)
    for i, ring in _cells(points, half):
        ring = ring * (1, FLAT)
        reach = np.hypot(*((ring - ring.mean(0)) / (1, FLAT)).T)
        loose = np.clip(1 + (gap[i] + 6) / EDGE, 0, 1) * GONE
        if reach.max() > half[i] * 2.2 or gap[i] > -5 or r.random() < loose:
            continue
        if garden.wheel(*ring.mean(0), where.layout) < 30:
            ring = garden.round_the_wheel(ring, where.layout)
        x, y = ring.T
        if (where.square(x, y) < square).any() or (where.track(x, y)[0] < 12).any() or (where.pond(x, y) < 28).any() or (where.pitch(x, y) < 2).any() or (where.stage(x, y) < 3).any() or (where.bed(x, y) < 0).any():
            continue
        stones.append((ring, half[i]))
    return stones
