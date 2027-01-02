"""The land south of the Ring, seen from high up and so built small: folds of
grass one behind another, the road out over the last one, groves on the
slopes."""
import trailkit  # noqa: F401
import kit
import land_sheet
import numpy as np
from kinds import THING
from nature import bush
from noise import mix, rgb, smooth

import world_noise as wn

from .views import PANEL

NEAR, FAR, HALF = 4.3, 44.0, 0.72
ROAD_END, ROAD_ROW = 2736, 552                              # where the road goes over the last fold
OPEN_FROM = 2330                                            # west of it the deck stands before the land
GRASS = dict(dry="#a89a74", green="#7d9a66", shade="#5f6a70", lit="#e6c08c", road="#dcc0a0", rut="#a58a7c", soil="#7a685f")
LEAF = ("#6d9468", "#93b26c", "#c9cc80")


def folds(x, y):
    """How the land rolls: folds as long across as they are far away."""
    across, away = x / y * 3.4, np.log(y) * 3.2
    roll = wn.at(across, away, 1.0, 71, 2) - 0.5
    return 0.085 * y * roll * smooth(3.5, 9, y) + 0.72 * smooth(16, 42, y) + 0.05 * y * (wn.at(across * 0.6, away * 2.2, 1.0, 96, 2) - 0.5) * smooth(9, 20, y)


def from_road(x, y):
    """How far from the road's middle, in half-widths of it."""
    row = PANEL.horizon + PANEL.focal * PANEL.eye / y
    t = np.clip((row - ROAD_ROW) / (900 - ROAD_ROW), 0, 1.3) ** (1 / 1.5)
    unit = 1800 + PANEL.focal * x / y
    middle = ROAD_END + np.sin(t * 7.4) * 330 * t ** 0.9 + 124 * t
    return np.abs(unit - middle) / (4 + 112 * t ** 1.6)


def lay():
    y = np.geomspace(NEAR, FAR, 1500)[:, None]
    x = np.linspace(-HALF, HALF, 2600)[None] * y
    y = y * np.ones_like(x)
    n = lambda size, seed, octaves=4: wn.at(x, y, size, seed, octaves)
    patch, mid, fine, blade = n(3.2, 23), n(0.5, 17), n(0.10, 19), n(0.030, 29, 3)
    off = from_road(x, y) + (mid - 0.5) * 0.3 + (fine - 0.5) * 0.3
    lane = smooth(1.12, 0.86, off)
    z = folds(x, y) + ((fine - 0.5) * 0.020 + (blade - 0.5) * 0.010) * (1 - lane) - 0.012 * lane
    c = {name: rgb(tone) for name, tone in GRASS.items()}
    colour = mix(c["dry"], c["green"], smooth(0.42, 0.60, patch * 0.7 + mid * 0.3))
    colour = mix(colour, c["lit"], smooth(0.55, 0.75, fine * 0.6 + mid * 0.4) * 0.45)
    colour = mix(colour, c["shade"], smooth(0.44, 0.28, fine * 0.5 + mid * 0.5) * 0.45)
    colour = colour * (0.90 + 0.22 * blade[..., None])
    earth = mix(c["road"], c["rut"], np.clip(1 - np.abs(off - 0.48) / 0.16, 0, 1) * 0.55 + (fine - 0.4) * 0.5)
    colour = mix(colour, c["soil"], smooth(1.35, 1.0, off) * 0.5)
    colour = mix(colour, earth, lane)
    land_sheet.stand("south-land", x, y, z, colour)


def groves(many=26):
    """Tall and low bushes standing close, clear of the road and of each other."""
    r = np.random.default_rng(904)
    kinds = [bush(300 + i, LEAF) for i in range(4)]
    taken = []
    for _ in range(900):
        if len(taken) >= many:
            break
        away = float(np.exp(r.uniform(np.log(5.6), np.log(30))))
        unit = float(r.uniform(OPEN_FROM if away < 14 else 200, 3640))
        half = float(r.uniform(0.35, 1.0)) * (0.45 + away * 0.035)
        x, y = PANEL.spot(unit, away)
        clear = min(float(from_road(np.array([[x + d]]), np.array([[y]]))[0, 0]) for d in (-half, -half / 2, 0, half / 2, half))
        if clear < 1.5 or any(abs(x - a) < half + h + 0.2 and abs(np.log(y / b)) < 0.16 for a, b, h in taken):
            continue
        taken.append((x, y, half))
        for _ in range(int(3 + half * 9)):
            px, py = x + float(r.normal(0, half * 0.5)), y + float(r.normal(0, 0.16 + away * 0.012))
            size = float(r.uniform(0.16, 0.34)) * (0.8 + away * 0.012)
            z = float(folds(np.array([[px]]), np.array([[py]]))[0, 0])
            kit.stand(kinds[int(r.integers(4))], (px, py, z - 0.03 * size), size * float(r.uniform(1.0, 1.35)), float(r.uniform(0, 6)), THING)
