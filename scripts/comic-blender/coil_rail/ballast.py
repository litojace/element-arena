"""Broken stone, wet: every stone its own height, slope and color, dark
where two meet. Laid as one sheet cut as fine as the picture is."""
import trailkit  # noqa: F401
import land_sheet
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth
from scipy.spatial import cKDTree

import world_noise as wn

from .views import METER, PANEL

NEAR, STONES, FAR = 0.78 * METER, 11.0 * METER, 40.0 * METER
SIZE = 0.068 * METER                                        # from one stone to the next
TONES = ("#6b7396", "#7d84a4", "#5a6188", "#8d8aa0", "#6f6a88", "#8a757a", "#776874")


def scattered(r):
    """Stones a jittered grid apart, over all the picture shows of them."""
    half = 1900 / PANEL.focal * STONES
    x, y = np.meshgrid(np.arange(-half, half, SIZE), np.arange(NEAR * 0.8, STONES, SIZE))
    x, y = (a.reshape(-1) + r.uniform(-0.42, 0.42, a.size) * SIZE for a in (x, y))
    seen = np.abs(x) < (1900 / PANEL.focal) * (y + 0.6)
    return np.stack([x[seen], y[seen]], -1)


def lay():
    r = np.random.default_rng(517)
    spots = scattered(r)
    y = np.geomspace(NEAR, FAR, 1500)[:, None]
    x = np.linspace(-1.85, 1.85, 3300)[None] * y
    y = y * np.ones_like(x)
    points = np.stack([x, y], -1).reshape(-1, 2)
    (near, next_one), which = (lambda d, i: (d.T, i[:, 0]))(*cKDTree(spots).query(points, k=2, workers=2))
    gap, which = ((next_one - near) / SIZE).reshape(x.shape), which.reshape(x.shape)
    n = len(spots)
    tilt, level, tone, wet = r.normal(0, 0.24, (n, 2)), r.uniform(-0.4, 0.5, n), r.integers(0, len(TONES), n), r.uniform(0.82, 1.2, n)
    dx, dy = x - spots[which, 0], y - spots[which, 1]
    grit = wn.at(x, y, 0.05, 31, 3) - 0.5
    single = smooth(STONES * 0.95, STONES * 0.45, y)        # far off, stones are only a grain
    body = smooth(0.0, 0.34, gap)
    z = SIZE * (0.46 * body + 0.26 * level[which] + 0.05 * grit) + tilt[which, 0] * dx + tilt[which, 1] * dy - 0.5 * SIZE
    tones = np.array([rgb(t) for t in TONES])
    stone = tones[tone[which]] * (wet[which] * (1 + 0.25 * grit))[..., None]
    stone = mix(rgb("#23233c"), stone, smooth(0.03, 0.20, gap))
    grain = mix(rgb("#3c4060"), rgb("#767c9c"), smooth(0.35, 0.65, wn.at(x, y * 0.4, 0.5, 23, 4)))
    land_sheet.stand("ballast", x, y, z * single, mix(grain, stone, single), GROUND)
