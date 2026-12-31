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

RIDGES = ((66.0, 484, 14, "#4a4e78"), (52.0, 506, 11, "#3c4068"))   # how far, the row, how it rolls, its color
PLAIN = "#2c2f52"
PYLONS = (tuple(130 + i * 430 for i in range(4)), tuple(2710 + i * 430 for i in range(3)))
STANDS, TALL = 60.0, 108
FORKS = (("west", 34, (610, 40), (502, 362)), ("east", 23, (2985, 58), (3122, 384)))
NEAR_FORKS = (("west", 34, (690, 70), (600, 392)), ("east", 23, (2830, 90), (2930, 392)))


def at(unit, row, away):
    x, y = PANEL.spot(unit, away)
    return x, y, PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def hills():
    units = np.arange(-200, 3801, 40)
    for i, (away, row, roll, colour) in enumerate(RIDGES):
        s = Shape("coil-hills", i).use(hue(colour, second=colour, mottle=0.25, grain=0.6, worn=0, vary=0))
        top = [row + roll * math.sin(u / 390 + i * 2.1) + roll * 0.4 * math.sin(u / 141 + i) for u in units]
        rows = [[at(u, t, away) for u, t in zip(units, top)], [(x, y - 9, z - 0.55) for x, y, z in (at(u, t, away) for u, t in zip(units, top))]]
        kit.stand(s.sheet(rows, both=True).mesh(), (0, 0, 0), index=THING)
    s = Shape("coil-plain", 9).use(hue(PLAIN, second="#363a62", mottle=0.35, grain=0.5, worn=0, vary=0))
    s.sheet([[(-80, 1.5, 0), (80, 1.5, 0)], [(-80, 60, 0), (80, 60, 0)]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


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
    foot = lambda unit: RIDGES[0][1] + 4
    for line in PYLONS:
        for unit in line:
            pylon(s, unit, foot(unit))
        s.use(P.iron())
        for up, half in ((0.70, 22), (0.99, 11)):
            for side in (-1, 1):
                for a in (line[0] - 430, *line):
                    pts = [at(a + 430 * t + side * half, foot(a) - TALL * up + 26 * 4 * t * (1 - t), STANDS) for t in np.linspace(0, 1, 12)]
                    s.tube(pts, 0.75 * k, 4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def forks(where=FORKS, away=24.0):
    for side, seed, a, b in where:
        bolt(at(*a, away), at(*b, away), side, 5.0 * away / PANEL.focal, seed, 4)
