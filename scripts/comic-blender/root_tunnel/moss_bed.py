"""The moss two old Echoes sit on: deep, soft, a hollow for each of them
(roots-burrow.ts mossBed; where they sit: OLD_SEATS)."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape
from roots.props import root_fern
from roots_deep.cave import heave
from roots_deep.matter import green
from roots_deep.views import PANEL, lying

SEATS = (0.643 * 3600, 0.703 * 3600)
MIDDLE, ROW, WIDE, HIGH = 2432, 718, 690, 132


def stand():
    away = PANEL.away_at(ROW)
    x, y, _ = lying(MIDDLE, ROW)
    k, sight = away / PANEL.focal, x / away      # it lies along our line of sight: laid square to the hall it leans
    half, deep = WIDE / 2 * k, (PANEL.away_at(ROW - HIGH / 2) - PANEL.away_at(ROW + HIGH / 2)) / 2
    seats = [(unit - MIDDLE) * k for unit in SEATS]
    s = Shape("moss-bed", 113)
    r = s.rnd
    for i in range(2300):
        a, d = r.uniform(0, math.tau), r.random() ** 0.5
        u, v = d * half * math.cos(a) * r.uniform(0.92, 1.06), d * deep * math.sin(a)
        sunk = max(0.0, *(1 - math.hypot((u - q) / (half * 0.34), v / (deep * 0.62)) for q in seats))
        high = 0.13 * (1 - d ** 3) * (1 - 0.75 * sunk)
        s.use(green(r.randrange(3))).ball((u + v * sight, v, high), r.uniform(0.026, 0.056), (1.3, 1.1, 0.75), 2, 0.25)
    kit.stand(s.mesh(), (x, y, float(heave(x, y))), index=THING)
    for unit, row, tall, seed in ((2131, 690, 96, 25), (2758, 702, 104, 26), (1584, 634, 56, 27)):
        fx, fy, _ = lying(unit, row)
        kit.stand(root_fern(seed), (fx, fy, 0), tall * PANEL.away_at(row) / PANEL.focal / 0.40, index=LITTLE)
