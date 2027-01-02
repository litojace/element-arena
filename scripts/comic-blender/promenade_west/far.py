"""Over the avenue's west end, the first sunset: hills, the arch."""
from promenade_hours import SUNSET

from . import horizon


def build(camera, look_only=False):
    horizon.build(camera, SUNSET)
    return camera
