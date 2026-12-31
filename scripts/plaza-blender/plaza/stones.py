"""Stones laid in the Plaza's ground: cut pavers with worn edges, and rounded
ones fitted together. A stone's outline is given in the game's px."""
import plazakit  # noqa: F401
import numpy as np
from game_view import UP, place
from scipy.spatial import Voronoi


def lay(shape, ring, up, *, edge=2.2, worn=1.3, tilt=(0.0, 0.0), deep=5.0, dome=0.0):
    """One stone: `ring` its outline (px, n × 2), its face `up` px over the
    ground, its rim taken off over `edge` px and `worn` px down."""
    ring = np.asarray(ring, float)
    mid = ring.mean(0)
    reach = np.hypot(*(ring - mid).T).mean()
    rows = []
    rim = [(0, deep), (0, worn), (edge * 0.35, worn * 0.35), (edge, 0)]
    for out, down in rim + [(reach * 0.55, -dome)] * (dome > 0):
        k = max(0.02, 1 - out / reach)
        p = mid + (ring - mid) * k
        lean = (p - mid) @ np.asarray(tilt)
        bx, by, bz = place(p[:, 0], p[:, 1], up - down + lean)
        row = list(zip(bx, by, np.broadcast_to(bz, bx.shape)))
        rows.append(row + row[:1])
    shape.sheet(rows[::-1])
    # The middle of its face, one flat piece.
    return shape.add(rows[-1][:-1], [tuple(range(len(ring)))], dome > 0)


def rounded(ring, cut=0.24):
    """An outline with each corner cut off."""
    nxt = np.roll(ring, -1, 0)
    return np.stack([ring * (1 - cut) + nxt * cut, ring * cut + nxt * (1 - cut)], 1).reshape(-1, 2)


def fitted(window, size, seed, keep, jitter=0.30):
    """Outlines of stones that fit together, wider than deep, over a window:
    those whose middle `keep(x, y)` likes."""
    r = np.random.default_rng(seed)
    x0, x1, y0, y1 = window
    deep = size * 0.74
    spots = [(x + (j % 2) * size / 2 + r.uniform(-jitter, jitter) * size, y + r.uniform(-jitter, jitter) * deep)
             for j, y in enumerate(np.arange(y0 - deep, y1 + deep, deep)) for x in np.arange(x0 - size, x1 + size, size)]
    spots = np.array(spots)
    cells = Voronoi(spots)
    good = keep(spots[:, 0], spots[:, 1])
    for k in np.nonzero(good)[0]:
        corners = cells.regions[cells.point_region[k]]
        if -1 in corners or len(corners) < 3:
            continue
        ring = cells.vertices[corners]
        if np.abs(ring - spots[k]).max() > size * 1.6:
            continue
        yield ring
