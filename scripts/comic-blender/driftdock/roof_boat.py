"""The bakery's boat alone, as it lies on the roof in the boardwalk's picture."""
from shallows_light import daylight

from . import homes


def build(camera, look_only=False):
    homes.build(only_boat=True)
    daylight()
    return camera
