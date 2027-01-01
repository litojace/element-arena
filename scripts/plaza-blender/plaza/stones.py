"""A stone laid in the Plaza's ground, its edges worn. Its outline is given in the game's px."""
import plazakit  # noqa: F401
import numpy as np
from game_view import UP, place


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
