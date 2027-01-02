"""Broad low steps, each a row of dressed basalt with its edge worn round,
paler up the middle where everybody climbs; and the cliff of columns they are
cut into. One `Stair` says where they lie, for the steps, the cliff that makes
room for them and the wax that ran down over them."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import paved
from hearth_town.basalt import wander
from kinds import THING
from kit import Shape, hue
from peaks.steps import basalt, caps
from rocks import columns

WORN = (("#a08e96", "#b8a6a6"), ("#ab99a0", "#c0aeac"))
TONES = (("#85748a", "#988797"), ("#7a6a80", "#8e7e90"), ("#8f7e8e", "#a2919c"))


@dataclass(frozen=True)
class Stair:
    """`foot`: how far off its first riser is. It climbs away from us along
    the line of sight, so `lean` says how far it goes aside for each unit."""
    foot: float
    steps: int
    rise: float
    deep: float
    half: float
    lean: float = 0.0
    worn: float = 1.0       # half how wide the worn middle is

    @property
    def high(self):
        return self.steps * self.rise

    @property
    def head(self):
        """Where its last riser is."""
        return self.foot + (self.steps - 1) * self.deep

    def middle(self, y):
        return self.lean * y

    def beside(self, x, y):
        """How far out from its middle a point is, its own edge at 1."""
        return abs(x - self.middle(y)) / self.half


def paint(tones):
    return [hue(a, second=b, mottle=0.20, grain=12, bump=0.45, worn=0.50, vary=0) for a, b in tones]


def steps(stair, seed, landing=2.4):
    s, worn, rest = Shape("broad-steps", seed), paint(WORN), paint(TONES)
    for i in range(stair.steps):
        y, z = stair.foot + i * stair.deep, i * stair.rise
        deep = stair.deep + 0.10 if i < stair.steps - 1 else landing
        cx = stair.middle(y)
        for a, b in paved.lengths(s.rnd, cx - stair.half, cx + stair.half, 0.62, (0.7, 1.35), whole=True):
            mid = abs((a + b) / 2 - cx)
            s.use(s.rnd.choice(worn if mid < stair.worn * s.rnd.uniform(0.75, 1.2) else rest))
            drop, out = s.rnd.uniform(0, 0.006), s.rnd.uniform(-0.010, 0.010)
            s.box(((a + b) / 2, y + out + deep / 2, z + stair.rise / 2 - 0.02 - drop / 2), (b - a - 0.012, deep, stair.rise + 0.04 - drop), 0.020)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cliff(name, stair, front, span, deep, r, seed, high=None, ends=0.0):
    """Columns as high as the stair, from `span` to `span`, its front `front`
    away; `ends`: how much lower it is by its ends."""
    x0, x1 = span
    high = high or stair.high

    def height(x, y):
        if y < front + wander(x, seed) * 0.8 or stair.beside(x, y) < 1.0 + r / stair.half:
            return None
        return high - ends * (abs(2 * (x - x0) / (x1 - x0) - 1)) ** 2
    columns(name, height, (x0, x1, front - 0.25, front + deep), basalt(), caps(), r, seed)
