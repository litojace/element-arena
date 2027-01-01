"""Snoozaku's Cloud Deck: a giant bed above the clouds on a clear evening. People
fight on its bedspread; pillows and a padded headboard behind, soft bolsters
down both sides, the blanket hanging over its foot toward us."""
import courtkit  # noqa: F401
from light import Light

from . import beside, frame, linen
from .quilt import lie  # noqa: F401

LIGHT = Light(sun=1.75, sun_colour="#ffe2d0", soft=0.12, sky=0.80, sky_colour="#b3b9ee", front=0.85, front_colour="#f0d8e4")
# The clouds' own: a low sun from the back, on the left.
FOG_LIGHT = Light(sun=3.2, sun_colour="#ffe4cc", sky=0.40), (0.62, -0.50, -0.48)
# The ground under the clouds is drawn that much lower than its spot.
BEHIND = 560


def stand_round(layout, part):
    frame.build()
    linen.pillows()
    linen.fold()
    linen.bolsters()
    linen.hanging()
    if part == "around":
        beside.build()
        beside.clouds()


def cover(layout):
    """Nothing on this floor is solid."""
    return []
