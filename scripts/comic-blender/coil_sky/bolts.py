"""The far storm's two forks of lightning alone, see-through: they strike
by themselves over the sky, so they are never painted into it (coilworks-far)."""
from coil_hours import STORM

from . import land


def build(camera, look_only=False):
    land.forks()
    STORM.light()
    return camera
