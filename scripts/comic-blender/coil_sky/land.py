"""The hills under the storm, the pylons that carry the town's current over
them, and the forks of lightning."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from coilworks import palette as P
from coilworks.sparks import bolt
from kinds import THING
from kit import Shape, hue

from .views import PANEL

# From over the town the horizon lies high (coil_wide/views.py).
RIDGES = ((66.0, 352, 15, "#4a4a5e"), (52.0, 386, 13, "#343446"), (42.0, 432, 11, "#26263a"))   # how far, the row, how it rolls, its color
PYLONS, APART = tuple(130 + i * 430 for i in range(9)), 430      # one line, from edge to edge
STANDS, TALL = 55.0, 112
# Out of a cloud and down to the hills' ridge (or the far roofs), no branch lower: seeds chosen by measuring.
FORKS = (("west", 571, (610, 30), (520, 378)), ("east", 152, (2985, 40), (3095, 375)))
NEAR_FORKS = (("west", 571, (690, 60), (600, 392)), ("east", 152, (2830, 70), (2930, 392)))


def at(unit, row, away):
    x, y = PANEL.spot(unit, away)
    return x, y, PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def ridge(i, unit):
    _, row, roll, _ = RIDGES[i]
    return row + roll * math.sin(unit / 390 + i * 2.1) + roll * 0.4 * math.sin(unit / 141 + i)


def hills():
    """Ridge before ridge, each down to the picture's foot: the town's own
    ground covers the rest."""
    units = np.arange(-200, 3801, 40)
    for i, (away, _, _, colour) in enumerate(RIDGES):
        s = Shape("coil-hills", i).use(hue(colour, second=colour, mottle=0.25, grain=0.6, worn=0, vary=0))
        rows = [[at(u, ridge(i, u), away) for u in units], [at(u, 960, away) for u in units]]
        kit.stand(s.sheet(rows, both=True).mesh(), (0, 0, 0), index=THING)


def pylon(s, unit, row):
    """Four legs drawn in to a waist, three arms, a cross brace between."""
    k = STANDS / PANEL.focal
    leg = lambda side, up: at(unit + side * (17 - 13 * min(1, up / 0.62)) if up < 0.62 else unit + side * 4, row - TALL * up, STANDS)
    s.use(P.iron())
    for side in (-1, 1):
        s.tube([leg(side, 0), leg(side, 0.62), leg(side, 1.0)], 1.5 * k, 5)
        for a, b in ((0.0, 0.24), (0.24, 0.44), (0.44, 0.62), (0.62, 0.82), (0.82, 1.0)):
            s.tube([leg(side, a), leg(-side, b)], 0.9 * k, 4)
    for up, half in ((0.70, 22), (0.86, 17), (0.99, 11)):
        s.tube([at(unit - half, row - TALL * up, STANDS), at(unit + half, row - TALL * up, STANDS)], 1.3 * k, 5)


def pylons():
    s = Shape("pylons", 3)
    k = STANDS / PANEL.focal
    foot = lambda unit: ridge(1, unit) + 6
    for unit in PYLONS:
        pylon(s, unit, foot(unit))
    s.use(P.iron())
    for a in (PYLONS[0] - APART, *PYLONS):                  # the wires, each from one to the next
        for up, half in ((0.70, 22), (0.99, 11)):
            for side in (-1, 1):
                pts = [at(a + APART * t + side * half, foot(a) * (1 - t) + foot(a + APART) * t - TALL * up + 26 * 4 * t * (1 - t), STANDS) for t in np.linspace(0, 1, 12)]
                s.tube(pts, 0.75 * k, 4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def forks(where=FORKS, away=24.0):
    for side, seed, a, b in where:
        bolt(at(*a, away), at(*b, away), side, 3.8 * away / PANEL.focal, seed, 4, born=0.22)
