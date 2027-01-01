"""The avenue at evening: the nearest lamps lit."""
from promenade_hours import SUNSET

from . import evening


def build(camera, look_only=False):
    evening.build(SUNSET, evening.NEAR)
    return camera
