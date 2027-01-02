"""Lumiwick's Sky Terrace: a campsite on a volcano's rim. People fight on the
worn tops of basalt columns; his tent, kettle and log benches round it, the
crater behind, the columns going down into the clouds in front."""
import courtkit  # noqa: F401
from fogsea import lay
from light import Light

from . import camp, columns, corners, crater, growth, lumber, plan
from .ground import lie  # noqa: F401

LIGHT = Light(sun=1.9, sun_colour="#ffe0c4", soft=0.10, sky=0.75, sky_colour="#b9bfe6", front=0.80, front_colour="#f2dcd2")
# The clouds' own: a low sun from the back, on the left.
FOG_LIGHT = Light(sun=3.2, sun_colour="#ffdcb4", sky=0.40), (0.62, -0.50, -0.48)
# Seams run every way: the ground's sheet is finer than most (px).
STEP = 1.1
# What lies deep in a seam: cool, for red on a floor is a warning's.
CREVICE = "#20262f"
# The ground under the clouds is drawn that much lower than its spot.
BEHIND = 560


def stand_round(layout, part):
    columns.stand()
    crater.build()
    lumber.build()
    camp.build()
    corners.build()
    growth.build()
    if part == "around":
        camp.firelight()
        lay((-1000, 2600, -470, 1330), plan.LEVEL, plan.BANKS, long=1.6, across=700, much=0.8,
            puffs=((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34)), calm=0.30, most=1.0, low=-0.20, cells=(8, 11))


def cover(layout):
    """Nothing on this floor is solid."""
    return []
