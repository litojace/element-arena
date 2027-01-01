"""The mount: five shelves of basalt, none centered on another, a flight of the
Wax Steps up each, old wax set hard over three of them, the Sky Terrace on
top. Each shelf runs back to the next one's foot."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
from hearth_town import basalt, spill
from kinds import THING
from kit import Shape

from .views import across, high


@dataclass(frozen=True)
class Shelf:
    """How far off its front is, the row its edge shows on, from where to
    where it runs across the picture; its steps: where, half how wide, and
    whether wax shuts them."""
    away: float
    row: float
    west: float
    east: float
    steps: float
    half: float
    waxed: bool

    @property
    def high(self):
        return high(self.row, self.away)


SHELVES = (Shelf(12.64, 694, 480, 3360, 1610, 50, False), Shelf(17.3, 602, 740, 3250, 2230, 44, True), Shelf(22.4, 508, 1000, 3020, 1790, 38, False),
           Shelf(27.0, 428, 1320, 2810, 2330, 32, True), Shelf(31.0, 352, 1600, 2580, 2090, 28, True))
TERRACE = (2090, 34.6, 500, 190)         # across, how far off, how wide it shows, the row of its edge
TREADS, TREAD = 8, 0.10


def stand():
    below = 0.0
    s = Shape("mount-steps", 11)
    for i, q in enumerate(SHELVES):
        k = q.away / 2900
        back = SHELVES[i + 1].away + 0.3 if i + 1 < len(SHELVES) else TERRACE[1] + 0.6
        x, half = across(q.steps, q.away), q.half * k
        cut = None if q.waxed else (x - half - 0.10, x + half + 0.10)
        basalt.bench(f"shelf{i}", across(q.west, q.away), across(q.east, q.away), q.away, q.high, back - q.away, 0.088 + 0.008 * i, 12 + i, 0.9 + 0.25 * i, cut)
        if q.waxed:
            spill.over(spill.Ledge(x, q.away - 0.12, q.high + 0.05 - below, half * 1.5), below - 0.02, 20 + i, flip=i == 3)
        else:
            basalt.flight(s, x, q.away + 0.72, below, q.high, half, TREADS, TREAD)
        below = q.high
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    unit, away, wide, row = TERRACE
    basalt.lantern_terrace(across(unit, away), away, below - 0.6, wide * away / 2900, high(row, away), 18, 0.22, 0.03)
