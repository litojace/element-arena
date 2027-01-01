"""The doorway with Wick's lantern burning on its sill: only what that adds is
shipped (lamplight.py)."""
from lantern_yard.lamps import glow

from . import doorway
from .front import AWAY


def build(camera, look_only=False):
    doorway.wall()
    glow((0, AWAY - 2.5, 0.55), 170, "#ff9a3c", size=0.10)  # set down before the step
    glow((0, AWAY + 0.5, 0.75), 190, "#ff9a3c", size=0.10)
    return camera
