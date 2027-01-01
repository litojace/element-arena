"""The night's end, the east paling (heights-first-light)."""
from heights_hours import FIRST_LIGHT

from .over_the_clouds import over

MOON = (2365, 226, 58)


def build(camera, look_only=False):
    return over(camera, FIRST_LIGHT, MOON)
