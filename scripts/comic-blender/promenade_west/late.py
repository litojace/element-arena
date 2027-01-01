"""The avenue late that night: every lamp lit (promenade-late)."""
from promenade_hours import NIGHT

from . import evening


def build(camera, look_only=False):
    evening.build(NIGHT, evening.LAST)
    return camera
