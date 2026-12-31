"""The storm that is two storms, over the hills (coilworks-far)."""
from coil_hours import STORM
from coil_town import thunder

from . import land


def build(camera, look_only=False):
    thunder.ceiling(camera)
    land.hills()
    land.pylons()
    land.forks()
    STORM.light()
    return camera
