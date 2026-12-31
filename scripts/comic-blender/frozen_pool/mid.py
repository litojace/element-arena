"""The pool Glacelle froze, among the reeds in the evening: a wide sheet of
ice the two of them sit on, a block of it standing up in the middle (`pool` in
backdrops/shallows-ground.ts)."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING
from noise import mix, rgb, smooth

import sheets
import still_water
import world_noise as wn
from ice import BLUE, DEEP, WHITE, frost, ice
from shallows_dusk import HORIZON, IN_WATER, SUN_AT, WATER, dusk
from shallows_marsh.plants import clumps
from standing import Place, lay_ground, pebbles
from tidal_flats import Flats

from .views import PANEL

# Across, the row its foot shows on, how tall it shows (the picture's units).
REEDS = ((329, 768, 330), (656, 733, 390), (914, 670, 290), (1139, 600, 78), (1439, 579, 52), (2164, 579, 66), (2498, 601, 90),
         (2720, 679, 270), (2970, 751, 400), (3350, 717, 340))
MIDDLE = (1810, 690)            # of the ice, in the picture
WIDE, BACK, FRONT = 942, 112, 187
TOP, UNDER = 0.012, -0.09       # the ice's own height, and how deep it goes
BOULDER = (1637, 778, 262, 142)  # across, the row its foot shows on, how wide and tall


def rim(turn):
    """How far out the ice goes at a turn round its middle (1: the oval)."""
    return 1 + 0.030 * np.sin(3 * turn + 0.7) + 0.022 * np.sin(7 * turn + 2.0) + 0.012 * np.sin(13 * turn)


def out_on(unit, row):
    """How far out from the middle a point of the picture is: 1 at the rim."""
    across, down = (unit - MIDDLE[0]) / WIDE, row - MIDDLE[1]
    down = np.where(down < 0, down / BACK, down / FRONT)
    return np.hypot(across, down) / rim(np.arctan2(down, across))


class Hollowed(Flats):
    """The Flats with the pool's own bed cut under its ice."""

    def heights(self, x, y, lie=None):
        z = super().heights(x, y, lie)
        unit, row, _ = PANEL.seen(x, y, 0.0)
        return np.where(out_on(unit, row) < 0.985, np.minimum(z, UNDER - 0.03), np.minimum(z, TOP + 0.02)).astype(z.dtype)


GROUND = Hollowed(firm=(5.0, 9.5), pools=0.45, seed=6, sea=WATER, horizon=HORIZON)


def colours(x, y, unit, row, out):
    """Its blue, the sky's rose far off and the sun on it, its cracks, and
    frost along the rim."""
    cloudy = wn.at(x / 2.2, y, 0.9, 511, 5)
    col = mix(rgb(BLUE), rgb(DEEP), smooth(0.36, 0.62, cloudy) * 0.95)
    col = mix(col, rgb("#f2c3bd"), smooth(720, 585, row) * 0.55)
    sun = np.exp(-(((unit - SUN_AT[0]) / (70 + 0.9 * (row - 504))) ** 2)) * smooth(820, 600, row)
    col = mix(col, rgb("#ffe3bd"), sun * (0.30 + 0.35 * smooth(0.45, 0.62, wn.at(unit / 60, row / 5, 1.0, 512, 3))))
    for size, seed, thin, strong in ((1.7, 513, 0.0060, 1.0), (0.62, 514, 0.0080, 0.6)):
        fold = np.abs(wn.at(x / 1.6, y, size, seed, 2) - 0.5)
        where = smooth(0.34, 0.50, wn.at(x, y, size * 1.7, seed + 9, 2))
        col = mix(col, rgb(WHITE), smooth(thin * 3.0, thin * 0.7, fold) * where * strong)
    snow = smooth(0.90, 1.0, out + (wn.at(x, y, 0.22, 516, 4) - 0.5) * 0.12)
    return mix(col, rgb(WHITE), snow * 0.85)


def sheet():
    """The ice, ring by ring out from its middle, and its edge down into the sand."""
    turn = np.linspace(0, 2 * np.pi, 720)
    rings = np.concatenate([np.linspace(0, 1, 260) ** 0.8, [1.004, 1.004]])
    reach = rings[:, None] * rim(turn)[None]
    down = np.sin(turn)[None] * reach
    unit = MIDDLE[0] + WIDE * np.cos(turn)[None] * reach
    row = MIDDLE[1] + np.where(down < 0, BACK, FRONT) * down
    x, y = PANEL.spot(unit, PANEL.away_at(row, TOP))
    y = np.broadcast_to(y, x.shape)
    z = np.full(x.shape, TOP)
    z[-2], z[-1] = TOP - 0.012, UNDER
    col = colours(x, y, unit, row, rings[:, None] * np.ones_like(x))
    col[-1] = rgb(DEEP)
    sheets.lay("pool-ice", x, y, z, col, index=LITTLE, rough=0.17)  # (no pen: it would ink all that lies low)


def boulder():
    """The block standing up in it: cut by the cold into flat faces."""
    u, row, wide, tall = BOULDER
    away = PANEL.away_at(row, TOP)
    k = away / PANEL.focal
    x, y = PANEL.spot(u, away)
    half, high = wide * k / 2, tall * k
    turns = np.array([0.05, 1.10, 2.05, 3.30, 4.05, 5.35])  # facing us: a broad face and two narrow ones
    s = kit.Shape("ice-boulder", 4).use(ice())
    rings = []
    for q, z, lean in ((1.0, -0.03, 0.0), (0.88, high * 0.86, -0.02), (0.74, high, -0.03)):
        rings.append([(half * q * np.cos(a) * (1 + 0.04 * np.sin(5 * a)) + lean, half * 0.72 * q * np.sin(a), z * (1 + 0.09 * np.sin(a + 1.9))) for a in turns])
    n = len(turns)
    s.add([p for ring in rings for p in ring], [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(2) for i in range(n)] + [tuple(range(2 * n, 3 * n))])
    at = (x, y + half * 0.70, TOP)
    kit.stand(s.mesh(), at, index=THING)
    s = kit.Shape("ice-boulder-frost", 4).use(frost())
    for i in range(70):
        a = i * 0.0903
        s.ball((half * 1.0 * np.cos(a), half * 0.72 * np.sin(a), 0.0), s.rnd.uniform(0.010, 0.026), (1.6, 1.1, 0.4), 2, 0.2)
    for ring in rings[1:]:  # white along its worn edges
        s.tube([*ring, ring[0]], 0.0045, 5)
    for i in range(n):
        s.tube([ring[i] for ring in rings], 0.0040, 5)
    for way, long in ((1.9, 0.16), (1.2, 0.12), (2.6, 0.10)):  # cracks from a knock on its broad face
        s.tube([(-0.05 + math.cos(way + 0.3 * (u > 0.5)) * long * u, -half * 0.70 + 0.012 * u, high * 0.35 + math.sin(way) * long * u) for u in (0.0, 0.5, 1.0)], [0.004, 0.003, 0.001], 4)
    kit.stand(s.mesh(), at, index=LITTLE)


def grit(many=130):
    r = np.random.default_rng(39)
    for _ in range(many):
        u, away = float(r.uniform(-50, 3650)), float(4.9 + 12 * r.random() ** 1.6)
        if out_on(u, PANEL.horizon + 1885 / away) > 1.04:
            yield u, away


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, 48.0), GROUND)
    sheet()
    boulder()
    pebbles(p, grit(), colour="#a89a8c", light="#d9cbb4")
    clumps(p, REEDS)
    GROUND.pour(camera, (3.6, 70.0))
    dusk()
    still_water.reflect_sky(PANEL, IN_WATER, 0.72)  # ice gives back less than water
    return camera
