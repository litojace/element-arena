"""The storm to the north: a wall of cloud on the horizon, tower behind tower,
tallest to the right. Two pictures of it (storm_back, storm_front), so the
nearer banks can come in faster than the tall one behind them. Laid over the
night's far land."""
import trailkit  # noqa: F401
import fog_bank
import kit
import model
import numpy as np
from fog_bank import Head
from kinds import CLOUDSEA
from kit import Shape

FOOT = 505               # the row the land's far edge hides it on
AWAY = 62.0
BANKS = ((14.0, 1.00, 520, 0.34), (7.0, 0.70, 430, 0.40), (0.0, 0.36, 330, 0.46))   # how much further, how tall against the wall, a tower's width, how close they stand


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


def wall(camera, banks):
    """Those of the BANKS, each as it stands in the whole wall."""
    r = np.random.default_rng(78)
    for i, (back, share, wide, close) in enumerate(BANKS):
        heads, unit = [], -250.0
        while unit < 3850:
            top = tall_at(unit) * share
            size = wide * float(r.uniform(0.8, 1.2)) * min(1.0, 0.45 + top / 300)
            heads.append(Head(unit, size, max(20.0, top - 0.19 * size), 12 + round(top / 16), 400 + len(heads) + 50 * i))
            unit += size * close * float(r.uniform(0.8, 1.2))
        if i in banks:
            fog_bank.stand(f"storm{i}", camera, AWAY + back, FOOT + 14, heads)


def build(camera, banks):
    wall(camera, banks)
    land(camera)
    model.sun(way=(0.34, 0.42, -0.84), energy=1.55, colour="#ffffff", angle=0.06)   # (its colors are the air's own)
    model.sky("#ffffff", 0.20)
    return camera
