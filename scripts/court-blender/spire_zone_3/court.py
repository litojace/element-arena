"""The Spire's third zone: a yard of dark slate on top of the tower, among the
roofs and crags of an old lantern yard that stand in the mist at dusk."""
import courtkit  # noqa: F401
from light import Light

from spire import stairs, tower
from spire.paving import BELOW

from . import far, stones
from .palette import P
from .platform import lie  # noqa: F401

LIGHT = Light(sun=2.0, sun_colour="#f3f1ee", sky=0.66, sky_colour="#bcc7dd", front=0.84, front_colour="#e9e3da")
# The clouds' own: a low light from the back, on the left. Their tops are lit, the
# side toward us lies in the shade.
FOG_LIGHT = Light(sun=3.4, sky=0.34), (0.62, -0.50, -0.48)
# The valley is drawn that much lower than its spot: it has to begin as much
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
