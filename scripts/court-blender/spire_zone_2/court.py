"""The Spire's second zone: a tower of sea-glass marble that stands in a still
turquoise sea, among white stacks."""
import courtkit  # noqa: F401
from light import Light

from spire import stairs, tower

from . import far, stones
from .palette import P
from .platform import BED, lie  # noqa: F401

LIGHT = Light(sun=2.2, sun_colour="#fff3da", sky=0.66, sky_colour="#b6d6ee", front=0.80, front_colour="#f4f1de")
# The bed of the sea is drawn that much lower than its spot: it has to begin as
# much further back.
BEHIND = 60 - BED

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
