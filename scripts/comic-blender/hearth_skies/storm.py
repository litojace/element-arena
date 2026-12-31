"""The storm to the north: a wall of cloud on the horizon, tower behind tower,
tallest to the right (hearthhollow-storm). Laid over the night's far land."""
import trailkit  # noqa: F401
import cloud_floor
import cloudsea
import kit
import model
import numpy as np
from kinds import CLOUDSEA
from kit import Shape

FOOT = 505               # the row the land's far edge hides it on
AWAY = 62.0
BANKS = ((10.0, 1.00, 400), (5.0, 0.72, 330), (0.0, 0.42, 250))   # how much further, how tall against the wall, a heap's width


def tall_at(unit):
    """How high the wall stands there, in the picture's units."""
    rise = np.interp(unit, (-200, 250, 900, 1500, 2100, 2900, 3800), (18, 60, 190, 265, 300, 385, 330))
    return float(rise * (1 + 0.16 * np.sin(unit / 171.0 + 0.8) + 0.09 * np.sin(unit / 67.0)))


def land(camera):
    """What stands before its foot: it takes the cloud out of the picture."""
    s = Shape("storm-foot", 1)
    away = AWAY - 14
    edge = camera.eye - (FOOT - camera.horizon) * away / camera.focal
    x = 3000 * away / camera.focal
    s.sheet([[(-x, away, edge), (x, away, edge)], [(-x, away, edge - 12), (x, away, edge - 12)]], smooth=False, both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=CLOUDSEA).is_holdout = True


def wall(camera):
    heaps = [cloud_floor.heap(780 + i, 0.55 + 0.2 * (i % 3), ((5, 0.62),)) for i in range(6)]
    behind = AWAY + 14                        # so that no hole opens between two heaps
    k = behind / camera.focal
    at = lambda unit, row_up: (*camera.spot(unit, behind), camera.eye + (camera.horizon - FOOT + row_up) * k)
    s = Shape("storm-behind", 2).use(cloudsea.cotton())
    units = range(-200, 3801, 50)
    s.sheet([[at(u, 0.0) for u in units], [at(u, tall_at(u) * 0.86) for u in units]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=CLOUDSEA)
    r = np.random.default_rng(78)
    for back, share, wide in BANKS:
        away = AWAY + back
        k = away / camera.focal
        unit = -200.0
        while unit < 3800:
            top, step = tall_at(unit) * share, wide * float(r.uniform(0.30, 0.46))
            up = 0.0
            while up < top:                       # puff on puff, less wide the higher
                size = wide * (1.0 - 0.35 * up / max(top, 1)) * float(r.uniform(0.75, 1.1)) * min(1.0, 0.35 + top / 200)
                x, y = camera.spot(unit + float(r.uniform(-0.2, 0.2)) * wide, away + float(r.uniform(-1.5, 1.5)))
                z = camera.eye + (camera.horizon - FOOT + max(0.0, min(up, top - size * 0.35))) * k
                kit.stand(heaps[int(r.integers(6))], (x, y, z), size * k / 2, float(r.uniform(-0.6, 0.6)), CLOUDSEA, bool(r.integers(2)))
                up += size * 0.42
            unit += step


def build(camera, look_only=False):
    wall(camera)
    land(camera)
    model.sun(way=(0.34, 0.42, -0.84), energy=1.55, colour="#ffffff", angle=0.06)   # (its colors are the air's own)
    model.sky("#ffffff", 0.20)
    return camera
