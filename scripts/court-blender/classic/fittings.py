"""What the hall is fitted out with: racks of wooden practice swords before the
paper, and red lanterns under the eave."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LAMP, THING

from . import palette as P
from .build import Built, at
from .hall import BAY, HEAD, SILL, WALL

RACKS = 200, 1200                       # the bays they stand in, the same way out from the middle
LANTERNS = 400, 600, 1000, 1200
SWORDS = 34, 48, 62, 76                 # how high each lies


def rack(s, mid):
    """Two posts on feet, a peg at each height, a sword across every pair."""
    y = WALL + 6
    for x in (mid - 44, mid + 44):
        s.use(P.dark()).block(x - 2.6, x + 2.6, y - 2, y + 1, SILL, 88, 0.008)
        s.block(x - 5, x + 5, y - 3, y + 1.4, SILL, SILL + 4, 0.008)
        for up in SWORDS:
            s.use(P.dark()).rod([(x, y, up - 2.6), (x, y + 5, up - 2.2), (x, y + 5.6, up + 1)], 1.2, 7)
    s.use(P.dark()).block(mid - 48, mid + 48, y - 1.5, y + 0.8, 84, 88, 0.008)
    for n, up in enumerate(SWORDS):
        way = 1 if n % 2 else -1
        line = [(mid + way * t * 62, y + 3, up + 2.4 * t * t) for t in np.linspace(-1, 1, 15)]
        s.use(P.plain(("#d9a869", "#c98f55")[n % 2], "#b57c45", bump=0.12)).tube([at(*p) for p in line], [0.019 - 0.0035 * k / 14 for k in range(15)], 9)
        grip = line[:5]
        s.use(P.cloth(("#3d4f74", "#8d3a3a")[n % 2])).rod(grip, 2.15, 9)
        x, gy, gup = line[5]
        s.use(P.lacquer()).rod([(x - 0.8 * way, gy, gup), (x + 0.8 * way, gy, gup)], 3.6, 12)


def lantern(s, x):
    """Red paper over bamboo hoops, a lacquer ring at each end, a gold tassel."""
    y, top = WALL + 15, HEAD - 12
    s.use(P.iron()).rod([(x, y, HEAD - 4), (x, y, top - 3)], 0.8, 6)
    s.use(P.lacquer()).round(x, y, [(5, top - 6), (6.4, top - 5.5), (6.4, top - 3), (1, top - 2)], 24)
    low = top - 38
    s.round(x, y, [(1, low - 3), (5.4, low - 2.5), (5.4, low), (4.6, low + 0.5)], 24)
    rows, hoops = 48, 7
    grid = []
    for j in range(rows + 1):
        t = j / rows
        q = 5 + 8.6 * math.sin(math.pi * (0.03 + 0.94 * t)) ** 0.62 - 0.7 * abs(math.sin(math.pi * hoops * t)) ** 0.7
        cx, cy, cz = at(x, y, low + (top - 6 - low) * t)
        grid.append([(cx + q / 100 * math.cos(a), cy + q / 100 * math.sin(a), cz) for a in np.linspace(0, math.tau, 37)])
    s.use(P.red_paper()).sheet(grid)
    s.use(P.cloth("#e0a63c", "#c48c2e"))
    s.rod([(x, y, low - 3), (x, y, low - 7)], 0.7, 6)
    s.round(x, y, [(2.6, low - 17), (2.2, low - 12), (1.2, low - 8), (0.6, low - 6)], 14)


def stand():
    s = Built("racks", 1)
    for bay in RACKS:
        rack(s, bay + BAY / 2)
    s.done(THING)
    s = Built("red-lanterns", 2)
    for x in LANTERNS:
        lantern(s, x)
    s.done(THING)
