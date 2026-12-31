"""At the idol's own foot in the evening: the cut-stone causeway the cast
stands on, water behind it, broken columns to both sides, the idol on its
steps in the middle (`throne` in backdrops/shallows-ground.ts: the paving's
far edge on 20.5, its near one on 7.5)."""
import trailkit  # noqa: F401
import kit
import numpy as np
import water
from kinds import PAVING, THING
from kit import hue
from noise import mix, rgb, smooth
from shallows.idol import DEEP as IDOL_DEEP, WIDE as IDOL_WIDE, idol
from shallows.stonework import ruin

import sea
import world_noise as wn
from paved import courses
from ruins import columns, wall
from shallows_dusk import SEA, SUN_AT, dusk

from .views import PANEL

NEAR, FAR = PANEL.away_at(833), PANEL.away_at(714)
LEVEL = -0.22  # the water, below the paving
IDOL = (1929, 675, 822)  # across, the row its steps' foot shows on, how wide
# Across, the row the water stands round it on, how tall it shows, its stones.
COLUMNS = ((590, 664, 510, 5), (888, 627, 152, 2), (1113, 592, 215, 4), (1265, 567, 122, 3),
           (2521, 563, 78, 2), (2671, 597, 290, 5), (2882, 635, 245, 3), (3200, 674, 430, 4))


def ripples(x, y, unit, away):
    row = PANEL.horizon + PANEL.focal * (PANEL.eye - LEVEL) / away
    deep = 0.13 + 0.17 * smooth(0.34, 0.66, wn.at(x / 2.4, y, 1.6, 471, 4))
    col = water.depths(deep, SEA)
    crest = wn.at(x / 3.2, y, 0.55, 472, 4)
    road = np.exp(-(((unit - SUN_AT[0]) / (50 + 1.7 * (row - 504))) ** 2))
    glint = smooth(0.52, 0.66, wn.at(unit / 44, row / 2.6, 1.0, 473, 3))
    col = mix(col, rgb("#ffd9a4"), road * (0.20 + 0.60 * glint))
    foam = np.maximum(smooth(0.66, 0.72, crest) * 0.35, road * glint * 0.35)
    for u, foot, half in [(u, r, t * 0.12 + 26) for u, r, t, _ in COLUMNS] + [(IDOL[0], IDOL[1] - 4, IDOL[2] * 0.54)]:
        d = np.hypot((unit - u) / half, (row - foot) / (half * 0.09 + 5))
        foam = np.maximum(foam, np.exp(-(((d - 1.0) / 0.22) ** 2)) * (0.35 + 0.8 * wn.at(unit / 40, row / 6, 1.0, 474, 3)))
    return col, foam


def causeway():
    x0, x1 = PANEL.spot(-450, FAR)[0], PANEL.spot(4050, FAR)[0]
    s = kit.Shape("idol-causeway")
    courses(s, x0, x1, NEAR, FAR, 5, 0.95, (ruin(0), ruin(1)), gap=0.022, uneven=0.007)
    s.use(hue("#4d4346", worn=0, vary=0)).box(((x0 + x1) / 2, (NEAR + FAR) / 2, -0.055), (x1 - x0, FAR - NEAR - 0.06, 0.02), 0.002)  # no light between them
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    w = kit.Shape("idol-causeway-wall")
    for y in (NEAR + 0.16, FAR - 0.16):
        wall(w, x0, x1, y, -0.50, 3, 0.15, 0.26, 0.8, (ruin(0), ruin(1)))
    kit.stand(w.mesh(), (0, 0, 0), index=THING)


def the_idol():
    u, row, wide = IDOL
    away = PANEL.away_at(row, LEVEL)
    k = wide / PANEL.focal * away / IDOL_WIDE
    x, y = PANEL.spot(u, away)
    kit.stand(idol(), (x, y + IDOL_DEEP / 2 * k, LEVEL - 0.02), k, index=THING)


def build(camera, look_only=False):
    causeway()
    the_idol()
    columns(camera, COLUMNS, LEVEL)
    sea.pour(camera, (FAR - 0.4, 60.0), LEVEL, ripples, name="idol-water", nets=(2.2, 4.5))
    dusk()
    return camera
