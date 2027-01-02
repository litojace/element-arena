"""The same hills once it is over: stars, and the last low heads of cloud
(coilworks-far-clear)."""
from coil_hours import CLEAR

from . import land


def build(camera, look_only=False):
    land.hills()
    land.pylons()
    CLEAR.light()
    return camera
