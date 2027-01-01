"""Where the fallen side walls' stones lie, from the wall that still stands
down to the near edge, and the sand the wind has heaped against them. All of
it lies outside the floor: `EDGE` is as far in as any stone comes."""
import math
from typing import NamedTuple

import courtkit  # noqa: F401
import numpy as np
from noise import smooth

SQUASH = 0.65
EDGE = 803         # px from the middle of the floor to the walls' inner side


class Lump(NamedTuple):
    """One stone, or a stretch of wall that still stands (`laid`)."""
    front: float       # where its near side lies, and how deep it is (drawn px)
    deep: float
    wide: float
    high: float
    turn: float = 0.0  # turned on the ground
    out: float = 2.0   # px between it and the edge
    tip: float = 0.0   # tipped over, toward the floor when above 0
    sunk: bool = False
    laid: bool = False

    def middle(self, way):
        """Across: far enough out that no corner passes the edge."""
        half = (self.wide * math.cos(self.turn) + self.deep / SQUASH * abs(math.sin(self.turn))) / 2
        # A tipped stone leans in over its foot.
        return 800 + way * (EDGE + self.out + half + self.high * abs(math.sin(self.tip)))


LEFT = (
    Lump(326, 34, 58, 17, 0.12, 4, sunk=True),
    Lump(424, 84, 76, 44, laid=True),
    Lump(458, 30, 50, 17, -0.18, 5),
    Lump(456, 28, 34, 14, 0.30, 62, sunk=True),
    Lump(528, 50, 78, 34, 0.30),
    Lump(566, 34, 50, 16, -0.25, 5, sunk=True),
    Lump(574, 34, 42, 25, 0.10, 62),
    Lump(616, 42, 50, 27, -0.12, 3),
    Lump(670, 42, 60, 25, 0.20, 5, tip=0.30),
    Lump(708, 34, 54, 17, 0.22, 4, sunk=True),
    Lump(784, 62, 70, 34, laid=True),
    Lump(818, 30, 46, 16, -0.20, 3),
    Lump(822, 28, 38, 15, 0.35, 54, sunk=True),
    Lump(882, 52, 82, 32, -0.18),
)
RIGHT = (
    Lump(338, 40, 70, 28, -0.24),
    Lump(370, 30, 46, 15, 0.25, 4, sunk=True),
    Lump(414, 40, 48, 23, 0.08, 3),
    Lump(406, 36, 42, 33, -0.10, 54),
    Lump(450, 32, 60, 15, -0.10, 3, sunk=True),
    Lump(566, 104, 78, 47, laid=True),
    Lump(600, 30, 50, 18, 0.28, 4),
    Lump(668, 54, 84, 36, 0.24),
    Lump(704, 34, 54, 15, -0.25, 4, sunk=True),
    Lump(750, 40, 56, 24, -0.16, 4, tip=0.26),
    Lump(784, 32, 46, 16, 0.20, 3),
    Lump(786, 38, 46, 24, 0.10, 56),
    Lump(820, 32, 60, 15, 0.12, 3, sunk=True),
    Lump(882, 54, 68, 35, -0.10),
)
SIDES = {-1: LEFT, 1: RIGHT}


def banks(x, y):
    """How high the sand is heaped against the stones (drawn px); none of it
    reaches the floor."""
    high = np.zeros_like(x)
    for way, lumps in SIDES.items():
        for k, s in enumerate(lumps):
            if s.sunk or k % 3 == 1:
                a = (x - s.middle(way) - 6) / (0.62 * s.wide + 8)
                b = (y - s.front + s.deep * 0.1) / (0.62 * s.deep + 8)
                high = np.maximum(high, (8.0 if s.sunk else 9.0) * np.exp(-a * a - b * b))
    return high * smooth(EDGE - 4, EDGE + 10, np.abs(x - 800))
