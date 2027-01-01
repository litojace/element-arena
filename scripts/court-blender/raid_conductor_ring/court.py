"""The Storm Twins' Conductor Ring: the roof of a concert hall in the rain.
People fight on flat green copper plates; music stands for a railing, a tuning
fork for a mast, and clouds of two weathers all round."""
import courtkit  # noqa: F401
from fogsea import lay
from light import Light

from . import hall, left_behind, music, plan
from .deck import lie  # noqa: F401

LIGHT = Light(sun=1.7, sun_colour="#ffe6c8", soft=0.14, sky=0.85, sky_colour="#a9bde0", front=0.80, front_colour="#dfe2ee")
# The clouds' own: a low sun from the back, on the right, where it has cleared.
FOG_LIGHT = Light(sun=3.0, sun_colour="#ffe2bc", sky=0.45), (-0.62, -0.50, -0.48)
# Deep in a fold it is cool: red on a floor is a warning's.
CREVICE = "#1a2a2c"
STEP = 1.1
# The ground under the clouds is drawn that much lower than its spot.
BEHIND = 560


def stand_round(layout, part):
    hall.build()
    music.build()
    left_behind.build()
    if part == "around":
        lay((-1000, 2600, -470, 1330), plan.LEVEL, plan.BANKS, long=1.6, across=700, much=0.8,
            puffs=((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34)), calm=0.30, most=1.0, low=-0.20, cells=(8, 11))


def cover(layout):
    """Nothing on this floor is solid."""
    return []
