"""The edge of Crabalot's sand court at the idol's foot, where the trail ends:
a bar of sand from the causeway to the steps, the sea running out on it, with a
low battlement wall on each wing and a tower out of the bucket at its end, the
way in between them left open."""
from dataclasses import dataclass

import numpy as np

from kinds import LITTLE
from noise import smooth
from sandcastle import high, px

from built import Built
from raid_lagoon import castle, molded

COURT = "#dcc08c"  # the sand he fights on
TOP = 0.035
TOWER, TALL, TEETH = 50, 78, 6  # px
MERLON, GAP, TOOTH = 17, 11, 9
WALL_WIDE, WALL_HIGH = 13, 7
WAY_IN = 0.80  # half of what the wings leave open before the stair


@dataclass(frozen=True)
class Bar:
    """`near`, the road's far edge, to `back`, under the landmark; its towers
    stand `half` to each side of `x`, sand all round their feet."""
    x: float
    near: float
    back: float
    half: float

    def rise(self, x, y, mid):
        """How much of it stands there, 0 to 1: flat on top, then down into the
        water along a winding edge (`mid`: the Flats' own noise)."""
        wind = (mid - 0.5) * 0.75 + 0.07 * np.sin(y * 7.0)
        out = np.maximum(np.abs(x - self.x) - self.half, 0)
        beyond = np.maximum(y - self.back, 0)
        flat = smooth(1.05, 0.30, np.hypot(out, beyond) + wind * smooth(0.0, 0.4, np.maximum(out, beyond)))
        return flat * smooth(self.near - 0.12, self.near, y)

    def heights(self, x, y, mid):
        """Level with the road where it meets it, a little higher further in."""
        return -0.012 + (TOP + 0.012) * smooth(self.near, self.near + 0.22, y) + (mid - 0.5) * 0.02


def castle_on(bar):
    """Its two towers, their shells and their low walls."""
    for side in (-1, 1):
        cx, front = px(bar.x + side * bar.half, bar.near + 0.10)
        castle.tower(f"bank-tower-{side}", cx, front, TOWER, TALL, TEETH, 60 + side)
        shells(cx, front, side)
        wing(bar, side, cx - side * TOWER * 0.45, front - 6)


def wing(bar, side, from_, middle):
    """A wall patted from a tower toward the way in, its battlements on it."""
    step = MERLON + GAP
    many = int((abs(from_ - bar.x * 100) - WAY_IN * 100 - GAP) / step)
    to = from_ - side * (GAP + many * step)
    top = high(TOP) + WALL_HIGH
    molded.bank(f"bank-wall-{side}", (min(from_, to), middle), (max(from_, to), middle), WALL_WIDE, top, 29 + side, step=1.2)
    for k in range(many):
        at = from_ - side * (GAP + MERLON / 2 + k * step)
        molded.tooth(f"bank-{side}-{k}", at, middle, 0, MERLON, WALL_WIDE * 0.75, top - 1, top + TOOTH, 700 + 40 * side + k)


def shells(x, front, side):
    """Pressed into the tower's face."""
    s = Built(f"bank-shells-{side}")
    castle.shell(s, x, front + 1, TALL * 0.44, 13, castle.SHELLS[side > 0])
    s.done(index=LITTLE).visible_shadow = False
