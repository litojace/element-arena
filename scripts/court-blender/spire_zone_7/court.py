"""The Spire's seventh zone: a yard of storm-gray slate over thunderclouds, masts on
the dark peaks round it."""
import courtkit  # noqa: F401
from light import Light

from spire import stairs, tower
from spire.paving import BELOW

from . import far, stones
from .palette import P
from .platform import lie  # noqa: F401

LIGHT = Light(sun=2.0, sun_colour="#f6f4f2", sky=0.68, sky_colour="#bcc0c8", front=0.80, front_colour="#f0eeee")
# The clouds' own: a low light from the back, on the left. Their tops are lit, the
# side toward us lies in the shade.
FOG_LIGHT = Light(sun=3.4, sky=0.34), (0.62, -0.50, -0.48)
# The land below is drawn that much lower than its spot: it has to begin as much
# further back.
BEHIND = 60 - BELOW

# The spokes and the rings run at every slant.
STEP = 1.0


def stand_round(layout, part):
    if part == "around":
        tower.stand(P)
        far.stand()


def cover(layout):
    return stones.cover(P, layout)


def light_up(piece, layout):
    stairs.light_up(P, piece)
