"""Down a lane of the maze by Duskveil's lantern, which the comic draws in its
paw (gardens-lane). Named `far` because the night sky is painted over it."""
from gardens_moon import moonlight
from lantern_yard.lamps import glow

from . import hedges, path
from .views import AHEAD

LANTERN = (0.0, 1.12 * AHEAD, 0.34)  # 1800 across, row 640, about where it stands


def build(camera, look_only=False):
    path.stand()
    hedges.stand()
    glow(LANTERN, 46, "#ffb05a", 0.09)
    glow((0, LANTERN[1] + 6.5, 1.0), 110, "#ffa24a", 0.3)  # what reaches down the lane
    moonlight(strong=0.02, sky_strong=0.10)
    return camera
