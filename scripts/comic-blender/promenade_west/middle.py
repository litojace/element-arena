"""The avenue at evening: the lamps lit half way."""
from promenade_hours import SUNSET

from . import evening


def build(camera, look_only=False):
    evening.build(SUNSET, evening.MIDDLE)
    return camera
