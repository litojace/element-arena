"""The same hills once it is over: stars, and the last low heads of cloud
(coilworks-far-clear)."""
from coil_hours import CLEAR
from coil_town import thunder

from . import land


def build(camera, look_only=False):
    thunder.ceiling(camera, thunder.LEFT, 81, 0.55)
    land.hills()
    land.pylons()
    CLEAR.light()
    return camera
