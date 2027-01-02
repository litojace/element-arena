"""The Storm Twins' Conductor Ring: the roof of a concert hall in the rain.
People fight on flat green copper plates; music stands for a railing, a tuning
fork for a mast, and clouds of two weathers all round."""
import courtkit  # noqa: F401
from fogsea import lay
from light import Light

from . import hall, left_behind, music, plan
from .deck import lie  # noqa: F401

LIGHT = Light(sun=1.6, sun_colour="#f6e4d4", soft=0.14, sky=0.80, sky_colour="#a6b4da", front=0.72, front_colour="#e0e0ea")
# The clouds' own: the moon stands high over the clear side, out of the picture.
FOG_LIGHT = Light(sun=3.2, sun_colour="#ffffff", sky=0.36), (-0.45, -0.42, -0.79)
# Deep in a fold it is cool: red on a floor is a warning's.
CREVICE = "#1a2a2c"
STEP = 1.1
# The ground under the clouds is drawn that much lower than its spot.
BEHIND = 560
# How fine the sea of clouds is (voxels across).
SEA = 520


def stand_round(layout, part):
    hall.build()
    music.build()
    left_behind.build()
    if part == "around":
        lay((-1000, 2600, -470, 1330), plan.LEVEL, plan.BANKS, long=2.4, across=SEA, much=0.7,
            puffs=((3.0, 46, 0.95), (1.9, 70, 0.50)), calm=0.40, most=0.95, low=-0.10, cells=(5, 6))


def cover(layout):
    """Nothing on this floor is solid."""
    return []
