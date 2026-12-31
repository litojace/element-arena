"""The doorway with Wick's lantern burning on its sill: only what that adds is
shipped (lamplight.py)."""
from lantern_yard.lamps import glow

from . import doorway
from .front import AWAY


def build(camera, look_only=False):
    doorway.wall()
    glow((0, AWAY - 0.35, 0.62), 60, size=0.10)
    glow((0, AWAY + 0.9, 0.9), 70, size=0.10)
    return camera
