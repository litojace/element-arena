"""The quay's stone face, the lake under it and the jetty that comes out to us
(paint/gardens-jetty.ts), the lake still, with the garden in it."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens.masonry import stone, wood
from kinds import PAVING, THING
from kit import Shape
from waterside import lily_pan

import still_water
from ropes import wound

from . import hill
from .views import PANEL, QUAY, STEP, UNIT, spot

LAKE = -46 * UNIT          # its level, under the quay's
LEFT, RIGHT = spot(0.405, QUAY)[0], spot(0.482, QUAY)[0]
OUT, DECK = 0.66 * STEP, 8 * UNIT
PILES = (0.9, 0.8, 0.72)
PADS = ((0.555, 0.800, 0.62), (0.600, 0.785, 0.70), (0.655, 0.805, 0.60), (0.835, 0.805, 0.72), (0.885, 0.815, 0.62), (0.915, 0.79, 0.55), (0.10, 0.80, 0.6))
MOON_PATH = 1350  # where across the moon shines down the water


def quay():
    s = Shape("garden-quay", 12)
    r = s.rnd
    for j in range(2):
        x = -13.0 - 0.2 * j
        while x < 13:
            long = r.uniform(0.48, 0.90)
            s.use(stone((j + int(x * 7)) % 2)).box((x + long / 2, hill.EDGE + 0.21, -0.12 - 0.20 * (j + 0.5)), (long - 0.012, 0.40, 0.19), 0.018)
            x += long
    s.use(stone(0)).box((0, hill.EDGE + 0.25, -0.70), (26, 0.36, 0.45), 0.01)
    x = -13.0
    while x < 13:  # the coping along its lip
        long = r.uniform(0.70, 1.15)
        s.use(stone(0)).box((x + long / 2, hill.EDGE + 0.21, -0.045), (long - 0.012, 0.52, 0.13), 0.024)
        x += long
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def jetty():
    s = Shape("garden-jetty", 13)
    r = s.rnd
    y, n = hill.EDGE + 0.02, 0
    while y > OUT:
        deep = r.uniform(0.27, 0.33)
        out = r.uniform(-0.05, 0.05)
        s.use(wood(n % 2)).box(((LEFT + RIGHT) / 2 + out, y - deep / 2, DECK - 0.02 + r.uniform(-0.006, 0.006)), (RIGHT - LEFT + 0.24, deep - 0.020, 0.07), 0.012, (0, 0, r.uniform(-0.006, 0.006)))
        for x in (LEFT + 0.10, RIGHT - 0.10):
            s.use(kit.hue("#2b2140", metal=0.4, worn=0.3)).ball((x + out, y - deep / 2, DECK + 0.016), 0.017, (1, 1, 0.5), 1)
        y -= deep
        n += 1
    for x in (LEFT + 0.12, RIGHT - 0.12):
        s.use(wood(0)).box((x, (OUT + hill.EDGE) / 2, DECK - 0.11), (0.12, hill.EDGE - OUT, 0.13), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("garden-piles", 14)
    for z in PILES:
        for x in (LEFT - 0.05, RIGHT + 0.05):
            top = DECK + 34 * UNIT * z
            s.use(wood(1)).tube([(x, z * STEP, LAKE - 0.4), (x, z * STEP, top)], [0.105, 0.098], 14)
            s.use(kit.hue("#c9b48c", second="#a8946e", grain=40, bump=0.6, worn=0.2, vary=0))
            wound(s, x, z * STEP, [top - 0.13 - 0.034 * i for i in range(4)], 0.10, 0.018, 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def moonlit(x, y):
    """The moon on the water: short flat glints in a path that widens to us."""
    unit = 1800 + x / y * PANEL.focal
    near = np.clip((hill.EDGE - y) / 5, 0, 1)
    path = np.exp(-(((unit - MOON_PATH) / (46 + 60 * near)) ** 2))
    glint = still_water.smooth(0.56, 0.64, still_water.wn.at(x * 0.45, y * 1.5, 0.22, 651, 3))
    return path * glint * 0.85


def lake(sky):
    """The lake, and the pond in the garden."""
    still_water.lay(PANEL, (13.5, hill.EDGE + 0.1), LAKE, lambda x, y: 1.0, lines=moonlit, body="#2c3a86", light="#cfd4ff", name="garden-lake", waves=0.16, most=0.70)
    x, y, a, b = hill.POND
    still_water.lay(PANEL, (y - b * 1.1, y + b * 1.1), hill.POND_LEVEL, lambda px, py: still_water.smooth(1.05, 0.8, hill.out_of_pond(px, py)) * 0.2, body="#2c3a86", light="#cfd4ff", name="garden-pond-water", waves=0.05, most=0.80, rows=260)
    for i, (part, z, k) in enumerate(PADS):
        kit.stand(lily_pan(i % 3 + 1), (*spot(part, z), LAKE), (k, k * 0.8, k), 0, THING)
    still_water.reflect_sky(PANEL, sky, 1.0)
