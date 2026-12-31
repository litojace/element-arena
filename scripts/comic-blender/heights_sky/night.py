"""Deep night, the moon high over the Nest's foot (heights-night)."""
from heights_hours import NIGHT

from .over_the_clouds import over

MOON = (2365, 226, 58)


def build(camera, look_only=False):
    return over(camera, NIGHT, MOON)
