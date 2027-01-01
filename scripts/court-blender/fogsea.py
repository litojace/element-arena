"""A sea of the story's soft clouds (comic-blender/fog.py) under a court that
stands high up: a few great puffs on one level foot, wide quiet stretches
between them."""
import courtkit  # noqa: F401
import cv2
import fog
import numpy as np
from noise import fbm, smooth

from game_view import UP, place

F = np.float32
SIDE = 1536
# How wide a puff is (cloud lengths), how many there are, how high they stand.
PUFFS = ((3.0, 24, 1.05), (1.7, 44, 0.60), (0.9, 90, 0.22))


def heights(seed, reach, mounds=(), puffs=PUFFS, calm=0.46, most=0.78, low=-0.06, cells=(4, 6)):
    """The clouds' map: `calm` is how much of it lies quiet (0.3 little, 0.6
    most), `low` how high the quiet parts lie (under 0 they open: gaps to see
    down through), `cells` how many heaps and swells go across the map."""
    n, px = SIDE, SIDE / reach
    r = np.random.default_rng(seed)
    where = smooth(calm, calm + 0.2, fbm((n, n), (cells[0],) * 2, seed, 3))
    out = 0.34 * fbm((n, n), (cells[1],) * 2, seed + 1, 3) + low
    for wide, many, tall in puffs:
        top = np.zeros((n, n), F)
        for x, y, a, long in zip(r.uniform(0, n, many), r.uniform(0, n, many), r.uniform(0.6, 1.2, many), r.uniform(1.1, 1.7, many)):
            if r.random() > where[int(y), int(x)] + 0.08:
                continue
            ry = wide * a * px / 2
            rx = ry * long
            x0, x1, y0, y1 = (int(v) for v in (max(0, x - rx), min(n, x + rx + 1), max(0, y - ry), min(n, y + ry + 1)))
            gy, gx = np.mgrid[y0:y1, x0:x1]
            d = np.clip(1 - ((gx - x) / rx) ** 2 - ((gy - y) / ry) ** 2, 0, 1) ** 0.65
            top[y0:y1, x0:x1] = np.maximum(top[y0:y1, x0:x1], d * a * tall)
        out = out + top
    # However many puffs lie on each other, they stay under `most`.
    out = np.where(out > 0, most * (1 - np.exp(-np.maximum(out, 0) / most)), out)
    v, u = np.mgrid[0:n, 0:n].astype(F) / n
    for a, b, ra, rb, tall in mounds:
        ragged = 1 + 0.5 * (fbm((n, n), (14, 14), seed + 2, 3) - 0.5)
        out = np.maximum(out, tall * smooth(1, 0.35, np.hypot((u - a) / ra, (v - b) / rb) * ragged))
    return cv2.GaussianBlur(out.astype(F), (0, 0), 0.03 * px)


def lay(window, level, banks=(), long=2.7, seed=5, across=560, soft=0.20, much=0.58, vapor=fog.Vapor(thick=30.0), **shape):
    """Fog over a window of the picture (px: x0, x1, y0, y1), its foot `level`
    drawn px up. `long`: one cloud length in units, `across`: voxels.
    `banks`: clouds that lie where we want them: x, y, half as wide and as
    deep as they are (px), and how high (cloud lengths)."""
    x0, x1, y0, y1 = window
    # A thing that lies low shows further down: its ground lies further up. What
    # stands nearer than the picture's last row still rises into it.
    (left, back, foot), (right, front, _) = place(x0 - 60, y0 + level - 60, level), place(x1 + 60, y1 + level + UP * long + 60, level)
    wide, deep = float(right - left), float(back - front)
    reach = max(wide, deep) / long
    side = long * reach
    mounds = [((x / 100 - float(left + right) / 2) / side + 0.5, (float(place(x, y)[1]) - float(front)) / side, rx / 100 / side, float(place(0, -ry)[1]) / side, tall) for x, y, rx, ry, tall in banks]
    room = fog.Room(long=long, reach=reach, tall=1.0)
    box = (-wide / 2, 0.0, -0.3 * long, wide / 2, deep, 1.35 * long)
    o = fog.stand("sea", fog.picture("sea", heights(seed, reach, mounds, **shape)), room, box, across, soft, much, vapor)
    o.location = (float(left + right) / 2, float(front), float(foot))
    return o
