"""Driftdock from afar with the tide in, just after sunset (shallows-evening):
lamps lit in every window, three boats lying at their stakes on the water."""
from dataclasses import replace

import trailkit  # noqa: F401
import kit
import numpy as np
import things as kinds_of
import water
from decking import weathered
from driftdock_wide import village
from driftdock_wide.wide import let_down
from kinds import THING
from noise import mix, rgb, smooth
from things import rope

import sea
import world_noise as wn
from shallows_late import LAST_LIGHT_AT, SEA, late

from .views import PANEL

DOWN = -0.30  # the tide stands this far below the planks
FROM_WATER = replace(PANEL, eye=PANEL.eye - DOWN)
# The turtle's boat (ending-stays) is a picture laid over this water: between the
# narrowest and the widest panel she covers 820 to 1302 across, and her
# reflection with her. These lie further off, so nothing of theirs may be there.
BOATS = ((675, 622, 1.65, 3.04, "#d9705c"), (1480, 604, 2.2, -0.14, "#e2b566"), (2160, 600, 2.1, 3.0, "#6fa8c4"))


def ripples(x, y, unit, away):
    """The evening's water: violet, the last light lying on it in a road."""
    row = 504 + FROM_WATER.focal * FROM_WATER.eye / away
    deep = 0.14 + 0.16 * smooth(0.34, 0.66, wn.at(x / 2.4, y, 1.8, 461, 4))
    col = water.depths(deep, SEA)
    crest = wn.at(x / 3.2, y, 0.62, 462, 4)
    road = np.exp(-(((unit - LAST_LIGHT_AT[0]) / (60 + 2.2 * (row - 504))) ** 2))
    glint = smooth(0.52, 0.66, wn.at(unit / 44, row / 2.6, 1.0, 463, 3))
    col = mix(col, rgb("#f4a98c"), road * (0.25 + 0.55 * glint))
    return col, smooth(0.66, 0.72, crest) * 0.28 + road * glint * 0.25


def boat(i, unit, row, long, turn, band):
    """She rides a little in the water, tied by the bow to a stake beside her."""
    x, y = FROM_WATER.spot(unit, FROM_WATER.away_at(row))
    k = long / 0.88
    kit.stand(kinds_of.rowboat(i + 1, band), (x, y, -0.045 * k), k, turn, index=THING)
    way = 1 if abs(turn) < 1.5 else -1
    bow = (x + way * long * 0.475, y - 0.01, 0.200 * k)
    stake = (x + way * (long * 0.5 + 0.42), y + 0.1)
    s = kit.Shape(f"stake-{i}")
    s.use(weathered(2)).tube([(*stake, -0.4), (*stake, 0.92)], [0.075, 0.066], 14)
    s.use(rope())
    s.tube([(bow[0] + (stake[0] - bow[0]) * u, bow[1] + (stake[1] - bow[1]) * u, bow[2] + (0.66 - bow[2]) * u - 0.16 * np.sin(np.pi * u)) for u in np.linspace(0, 1, 14)], 0.017, 7)
    s.lathe([(0.070, 0.62), (0.092, 0.65), (0.070, 0.68)], 14, (*stake, 0), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tide():
    sea.pour(FROM_WATER, (6.5, 58.0), 0.0, ripples, name="evening-tide", nets=(2.2, 4.5))
    for i, b in enumerate(BOATS):
        boat(i, *b)


def build(camera, look_only=False):
    let_down(tide, DOWN)
    village.build(lit=True, aground=False)
    late()
    return camera
