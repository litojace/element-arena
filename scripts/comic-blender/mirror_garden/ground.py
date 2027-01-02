"""What one walks on: raked gravel, a striped lawn, a marble curb between."""
from types import SimpleNamespace

import trailkit  # noqa: F401
import kit
import numpy as np
from glass_town.stone import polished
from kinds import GRASS, GROUND, THING
from kit import Shape, hue
from standing import pebbles

GREENS = (("#6b9a4c", "#8ab65e"), ("#5d8c44", "#7aa854"))


def _sheet(name, stuff, x0, x1, y0, y1, z, index):
    s = Shape(name).use(stuff)
    s.sheet([[(x0, y0, z), (x1, y0, z)], [(x0, y1, z), (x1, y1, z)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def raked(k=1.0):
    return hue("#e2d6c2", second="#d0bfa8", mottle=0.10, grain=70 / k, bump=0.9, worn=0, vary=0)


def gravel(camera, near, far, grit=0, seed=3, k=1.0, over=-0.002):
    """From one row to another, `grit` stones of it lying loose; `k`: how small
    the world is built; `over`: how high it lies."""
    y0, y1 = camera.away_at(near), camera.away_at(far)
    wide = 0.75 * y1
    _sheet("gravel", raked(k), -wide, wide, y0 * 0.9, y1, over, GROUND)
    if grit:
        r = np.random.default_rng(seed)
        place = SimpleNamespace(at=lambda u, away: (*camera.spot(u, away), 0.0))
        rows = near - (near - far) * r.random(grit) ** 1.5
        pebbles(place, zip(r.uniform(-60, 3660, grit), camera.away_at(rows)), seed, "#cdb8a0", "#f4ead8", 0.42 * k)


def lawn(camera, near, far, stripe=230):
    """Mown in stripes that run away from us."""
    y0, y1 = camera.away_at(near), camera.away_at(far)
    wide, k = 0.75 * y1, stripe * y0 / camera.focal
    n = int(wide / k) + 1
    for i in range(-n, n):
        a, b = GREENS[i % 2]
        _sheet("lawn", hue(a, second=b, mottle=0.18, grain=22, bump=0.6, worn=0, vary=0), i * k, (i + 1) * k, y0, y1, 0.0, GRASS)


def curb(camera, row, tall=13, block=186):
    """Blocks of marble along the lawn's edge."""
    y = camera.away_at(row)
    k, s = y / camera.focal, Shape("curb")
    for i in range(-3, 24):
        x = ((i + 0.5) * block - 1800) * k
        s.use(polished(i)).box((x, y + 9 * k, tall * k / 2), ((block - 2.5) * k, 20 * k, tall * k), 2.5 * k)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
