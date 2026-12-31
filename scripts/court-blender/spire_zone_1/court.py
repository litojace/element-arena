"""The Spire's first zone: a sandstone platform on top of the tower, above the
clouds. Its side goes down in arcades like the old coliseum's; round it tall
rocks and what is left of an arch stand out of the cloud."""
import courtkit  # noqa: F401
from light import Light

from . import far, stones, tower
from .platform import lie  # noqa: F401
from .stairs import light_up  # noqa: F401
from .stones import cover  # noqa: F401

LIGHT = Light(sun=2.2, sun_colour="#ffe6bb", sky=0.64, sky_colour="#b4c4ee", front=0.80, front_colour="#ffdcb4")

# The spokes and the rings run at every slant.
STEP = 1.0


def stand_round(layout, part):
    if part == "around":
        tower.stand()
        far.stand()
