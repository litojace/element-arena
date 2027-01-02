"""The hills under the storm that is two storms (coilworks-far)."""
from coil_hours import STORM

from . import land


def build(camera, look_only=False):
    land.hills()
    land.pylons()
    STORM.light()
    return camera
