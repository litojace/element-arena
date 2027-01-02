"""The comic's view toward the Spire (spire_view), in the taller frame a
loading painting needs: more sky over the tower, more ground under the road.

What stands there is placed by the comic's own camera, so it is one view: this
one only steps back in the picture, never in the world.
"""
from dataclasses import replace

from spire_view.views import PANEL

BACK = 0.82      # how large the comic's view shows here
MORE_SKY = 75.0  # how much sky is added over it, in the comic's units
VIEW = replace(PANEL, focal=PANEL.focal * BACK, horizon=(PANEL.horizon + MORE_SKY) * BACK)
VIEWS = {"panel": VIEW}

# What of the frame is the painting, 3 to 2: across from, to, rows from, to.
# The tower stands left of its middle, clear of the game's name (top right).
WINDOW = (1620, 2970, 0, 900)


def here(unit, row):
    """Where a place of the comic's picture shows in this one."""
    return 1800 + (unit - 1800) * BACK, (row + MORE_SKY) * BACK
