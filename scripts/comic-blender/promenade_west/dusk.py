"""The avenue at evening: its lamps still out (promenade-dusk)."""
from promenade_hours import SUNSET

from . import evening


def build(camera, look_only=False):
    evening.build(SUNSET, 0)
    return camera
