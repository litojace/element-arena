"""Over the avenue's west end, late that night: hills, the arch."""
from promenade_hours import NIGHT

from . import horizon


def build(camera, look_only=False):
    horizon.build(camera, NIGHT)
    return camera
