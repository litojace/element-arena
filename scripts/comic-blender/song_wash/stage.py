"""Where the four washes come in and when: units across the picture, and ms
from the moment the first one breaks. They break on the song's notes
(WAVES_BREAK in backdrops/premiere-places.ts)."""
from dataclasses import dataclass

import trailkit  # noqa: F401
from shallows_song.views import PANEL
from shallows_water.drawings import Clip

APART = 430      # from one note to the next as it is modeled, ms
PLAYED = 500     # ...and in the film, on its music's beat (premiere/timing.ts)
MIDDLE = 1800    # the map counts from here: the middle of the picture, ...
EDGE_ROW = 715   # ...and the row where the still sea ends
SHORE = PANEL.away_at(EDGE_ROW)


@dataclass(frozen=True)
class Wash:
    breaks: int    # ms
    middle: float  # units
    half: float    # half as wide as it is, in units
    high: float    # as it breaks; a champion is about 1
    row: float     # how far down the picture its foam runs, at its furthest

    @property
    def runs(self):
        """How far up the sand that is."""
        return SHORE - PANEL.away_at(self.row)


WASHES = (
    Wash(0, 1770, 330, 0.11, 741),
    Wash(APART, 2010, 430, 0.15, 758),
    Wash(2 * APART, 2260, 560, 0.20, 778),
    # The last is the widest, and comes up to the villagers' feet.
    Wash(3 * APART, 2050, 1060, 0.27, 812),
)
# What of the picture a drawing may reach: columns, rows.
WINDOW = (940, 3160, 560, 850)
# The moments drawn: close together while the water is quick.
TIMES = (*range(-800, 2200, 80), *range(2200, 3400, 120))


def shown(t):
    """When the film shows the moment `t` of the model."""
    return round(t * PLAYED / APART)


DRAWN = {shown(t): t for t in TIMES}
CLIPS = (Clip(at=tuple(DRAWN), low=tuple(DRAWN)[::2], melts_from=shown(1680)),)
STILL = shown(1840)  # with Reduce motion this one: the last, as far up as it comes
# Px for each of the picture's units (900 to a panel's height), and on Low.
SCALE, LOW_SCALE = 0.56, 0.44
