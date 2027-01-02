"""Over the avenue's west end, a little later: hills, the arch."""
from promenade_hours import AFTERGLOW

from . import horizon


def build(camera, look_only=False):
    horizon.build(camera, AFTERGLOW)
    return camera
