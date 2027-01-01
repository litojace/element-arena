"""The marble's veins: long lines that run the one way the stone was pressed,
swell and thin out, and send finer ones off at a slant, as real ones do."""
import math
from functools import lru_cache

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from scipy.spatial import cKDTree

from game_view import GROUND_Y

from . import palette as P

STEP = 2.0
# Each long vein: where it enters (px across, ground units down), which way it
# runs (radians, down to the right), how long it is, and how thick (px).
LONG = (
    (-60, 210, 0.42, 1120, 3.4), (-60, 760, 0.30, 900, 2.6), (250, 0, 0.62, 820, 2.4), (560, 1395, -0.34, 760, 2.4),
    (880, 0, 0.55, 980, 3.2), (900, 1010, 0.33, 860, 3.0), (1180, 0, 0.66, 560, 2.2), (60, 1160, 0.26, 620, 2.4), (1130, 560, 0.44, 620, 2.4),
)


def _walk(r, x, y, way, long, thick, out, depth=0):
    """One vein, step by step: it drifts, and turns back to its way."""
    drift, bend, n = 0.0, 0.0, int(long / STEP)
    swell = r.uniform(0, 6.3)
    forks = sorted(r.integers(int(n * 0.12), max(int(n * 0.85), 2), 3 if depth == 0 else 1)) if depth < 2 else []
    for k in range(n):
        bend = 0.94 * bend + r.normal(0, 0.0045)
        drift = 0.985 * drift + bend
        x, y = x + STEP * math.cos(way + drift), y + STEP * math.sin(way + drift)
        u = k / n
        taper = min(1, u / 0.05 + 0.3 * (depth > 0)) * (1 - u) ** 0.55
        out.append((x, y, thick * taper * (0.66 + 0.34 * math.sin(k * STEP / 95 + swell))))
        if k in forks:
            side = r.choice((-1, 1))
            _walk(r, x, y, way + drift + side * r.uniform(0.35, 0.62), long * r.uniform(0.18, 0.36), thick * 0.55, out, depth + 1)


@lru_cache(maxsize=1)
def drawn():
    r, out = np.random.default_rng(29), []
    for vein in LONG:
        _walk(r, *vein, out)
    points = np.array(out)
    return cKDTree(points[:, :2]), points[:, 2]


def veins(x, y, colour, noise):
    tree, thick = drawn()
    ragged = (noise(x, y, 60, 20, 3) - 0.5) * 9.0
    out, k = tree.query(np.stack([x + ragged, y / GROUND_Y + ragged], -1).reshape(-1, 2), distance_upper_bound=60, workers=-1)
    out, wide = np.where(np.isfinite(out), out, 60).reshape(x.shape), thick[np.minimum(k, len(thick) - 1)].reshape(x.shape)
    # A broad soft band of gray, and in it a thread that comes and goes.
    strong = np.clip(wide / 2.4, 0, 1)
    band = np.exp(-((out / (3 + 5.5 * wide)) ** 2)) * strong
    thread = np.exp(-((out / (0.9 + 0.8 * wide)) ** 2)) * strong * (0.35 + 0.65 * smooth(0.40, 0.62, noise(x, y, 90, 21, 3)))
    colour = mix(colour, rgb(P.VEIN_SOFT), 0.50 * band)
    return mix(colour, rgb(P.VEIN), 0.50 * thread)
