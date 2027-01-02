"""The land out to the hills (ring-south)."""
from coil_hours import DAWN

from . import land


def build(camera, look_only=False):
    land.lay()
    land.groves()
    DAWN.light()
    return camera
