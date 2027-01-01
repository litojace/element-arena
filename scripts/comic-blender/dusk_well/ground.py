"""The road past Pillarfoot's well, and the sea water that ran over the well's
rim and away down the road's far side toward the sunset."""
import trailkit  # noqa: F401
import numpy as np

import world_noise as wn
from meadow_ground import Meadow

from .views import PANEL

F = np.float32
NEAR, FAR = 5.9, 8.45                         # the road's two sides, away from us
WELL = (2394, 8.95)                           # the well: across, how far
WELL_X, WELL_Y = PANEL.spot(*WELL)
DEEP = 0.05                                   # how deep the stream has cut


def road_edge(x, y):
    return np.abs(y - (NEAR + FAR) / 2 - 0.08 * np.sin(x * 0.7)) - (FAR - NEAR) / 2


def stream_y(x):
    """The stream's middle: from the well's foot onto the road, then west."""
    x = np.asarray(x, F)
    along = np.clip((WELL_X + 0.1 - x) / 0.9, 0, 1)
    return WELL_Y - 0.45 - 0.62 * along ** 0.7 + 0.13 * np.sin(x * 1.15 + 0.6) + 0.05 * np.sin(x * 2.7) - 0.10 * np.clip((WELL_X - x) / 7, 0, 1)


def off_the_water(x, y):
    """How far a point lies outside the water, less than 0 in it."""
    x, y = np.asarray(x, F), np.asarray(y, F)
    ragged = (wn.at(x, y, 0.55, 45, 4) - 0.5) * 0.26
    wide = 0.12 + 0.26 * wn.at(x, np.zeros_like(x), 1.1, 46, 3)
    run = np.where(x < WELL_X + 0.15, np.abs(y - stream_y(x)) - wide, 9.0)
    pool = np.hypot((x - WELL_X) / 0.78, (y - WELL_Y + 0.12) / 0.52) * 0.52 - 0.50
    return np.minimum(run, pool) + ragged


class Wet(Meadow):
    """The meadow with the stream's bed in it; the water stands in the bed."""

    def water(self, x, y):
        return super().heights(x, y) - 0.4 * DEEP

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        bed = np.clip(0.5 - off_the_water(k.x, k.y) / 0.16, 0, 1)
        return super().heights(k.x, k.y, k) - DEEP * bed

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        col, bare = super().colours(k.x, k.y, k)
        damp = np.clip(1 - off_the_water(k.x, k.y) / 0.16, 0, 1)  # the ground drinks at its edge
        return col * (1 - 0.38 * damp[..., None]), np.maximum(bare, damp)


GROUND = Wet(road_edge, level=14.0, seed=11, ragged=0.9)
