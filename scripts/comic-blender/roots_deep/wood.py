"""The roots, laid by where they show: the trail map's own wood
(trail-blender/roots/wood.py)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE
from kit import Shape
from roots.wood import Root, bark, smooth_line

from .cave import away, heave
from .views import PANEL, ROOF, world


def wood(points, thick, seed, *, planted=False, tone=0, strands=3, swell=0.0):
    """One root through (unit, row, how far) points; `thick`: half of what it
    measures at both its ends, in the land's units. `planted`: it splays where
    it meets the floor."""
    return Root([world(*p) for p in points], *thick, seed, swell=swell, ground=heave if planted else None, strands=strands, tone=tone)


def fall(x0, x1, thick, bow, seed, before=0.25):
    """One down the wall from the roof to the floor; places are parts of the
    width, `thick` the picture's units."""
    u0, u1 = x0 * 3600, x1 * 3600
    d0, d1 = float(away(u0)) - before, float(away(u1)) - before
    top = PANEL.horizon + PANEL.focal * (PANEL.eye - ROOF - 0.15) / d0
    low = PANEL.horizon + PANEL.focal * PANEL.eye / d1
    r = thick / 2 * d1 / PANEL.focal
    points = ((u0, top, d0), (u0 + bow, top + (low - top) * 0.35, d0), (u1 + bow * 0.5, top + (low - top) * 0.7, d1), (u1, low, d1))
    return wood(points, (r, r), seed, planted=True, tone=seed, swell=0.4)


def pillar(unit, row, lean, seed, thick=0.155):
    """Thick as a door, from past the roof down to the floor at `row`."""
    d = PANEL.away_at(row)
    points = ((unit - lean * 2, -330, d), (unit + lean * 0.8, 180, d), (unit - lean * 0.6, 420, d), (unit + lean * 0.4, 640, d), (unit, row, d))
    return wood(points, (thick, thick * 1.05), seed, planted=True, strands=1, swell=0.3)


def hanging(name, spots, seed, long=(0.08, 0.42)):
    """Thin ones out of an edge over us: (unit, away, how high)."""
    s = Shape(name, seed)
    r = s.rnd
    for u, d, z in spots:
        x, y = PANEL.spot(u, d)
        deep, a, b, k = r.uniform(*long), r.uniform(-0.12, 0.12), r.uniform(-0.05, 0.05), r.uniform(0.006, 0.014)
        line = smooth_line([(x, y, z + 0.05), (x + a * 0.3 + b, y, z - 0.35 * deep), (x + a * 0.8, y, z - 0.7 * deep), (x + a, y, z - deep)], 5)
        s.use(bark(r.randrange(2))).tube([tuple(p) for p in line], [k * (1 - 0.92 * i / len(line)) for i in range(len(line))], 6)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def from_the_roof(seed, many=54):
    r = np.random.default_rng(seed)
    units, far = r.uniform(0, 3600, many), r.uniform(6.6, 11.5, many)
    keep = far < away(units) - 0.4
    hanging("roof-rootlets", [(float(u), float(d), ROOF) for u, d in zip(units[keep], far[keep])], seed + 1, (0.05, 0.24))
