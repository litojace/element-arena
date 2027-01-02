"""Candle wax spilled over a ledge and set hard: a thick lip where it came over,
tongues of different lengths that end in round drops, a pool under those that
reached the ground, and at the top the candles it all came from."""
from dataclasses import dataclass, replace

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape
from peaks.props import wax as material

from . import wax
from .drape import Skin, pool

# Each tongue: where across (-1 to 1), how far down it gets, how stout. Most are
# thin, no two neighbors end level, and the two that reach the ground run side by
# side, off the middle: a few stout ones look like arms and legs.
TONGUES = ((-0.94, 0.20, 0.07), (-0.80, 0.50, 0.09), (-0.66, 0.34, 0.08), (-0.50, 1.0, 0.14), (-0.33, 1.0, 0.12), (-0.18, 0.76, 0.10), (-0.04, 0.40, 0.08),
           (0.08, 0.60, 0.10), (0.22, 0.28, 0.08), (0.36, 0.50, 0.09), (0.50, 0.84, 0.12), (0.64, 0.64, 0.09), (0.79, 0.30, 0.08), (0.92, 0.42, 0.07))
# The candles on the edge: where across, how far back, how stout, how tall.
CANDLES = ((-0.66, 0.24, 0.17, 0.66), (-0.34, 0.18, 0.13, 0.34), (0.30, 0.26, 0.15, 0.48), (0.62, 0.18, 0.12, 0.24))
POOL = -0.42        # where the two came down
MELT = 0.020        # how much their edges ran together


@dataclass(frozen=True)
class Ledge:
    """A flight of one step, as drape.Skin knows them (high_steps/broad.py
    Stair): its front `foot` away from us, its middle at x, half how wide the
    wax may lie on it, how high it is over the ground before it."""
    x: float
    foot: float
    rise: float
    half: float
    steps: int = 1
    deep: float = 0.4

    @property
    def high(self):
        return self.rise

    @property
    def head(self):
        return self.foot

    def middle(self, y):
        return self.x + 0.0 * y


def over(ledge, ground, seed, flip=False):
    """The wax on a ledge that stands on `ground`; `flip`: the other way round."""
    side, tall, half = -1 if flip else 1, ledge.rise, ledge.half
    skin = Skin(ledge, seed, fill=0.10)
    edge, r = skin.edges[-1], skin.rnd
    thick = 0.13 * half
    skin.run(0.0, edge + 0.42, edge - 0.10 * tall, 0.92 * half, 0.6 * thick, 0.0, seed)
    for i, (u, down, stout) in enumerate(TONGUES):
        ends = edge - tall * down * r.uniform(0.90, 1.0) if down < 1 else edge - tall - 0.10
        skin.run(side * u + r.uniform(-0.02, 0.02), edge + 0.34 * (1 - 0.5 * abs(u)), ends, 1.15 * stout * half, thick * (0.5 + 3.6 * stout), 0.30 if down < 1 else 0.0, seed + 3 * i, 0.5)
    skin.melt(MELT * half)
    lift(skin, ground).stand("spilled-wax", material(0))
    pool(replace(ledge, x=ledge.x + side * POOL * half), material(0), 0.42 * half, 0.30 * half, 0.22, seed, ground)
    s = Shape("spill-candle", seed)
    for u, back, stout, high in CANDLES:
        wax.stub(s, (ledge.x + side * u * half, ledge.foot + back, ground + tall + 0.02), stout * half, high * half)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lift(skin, ground):
    skin.points[:, 1] += ground
    return skin
