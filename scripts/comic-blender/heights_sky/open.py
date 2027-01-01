"""The evening, turned away from the Cloud Deck (heights-sky)."""
from heights_hours import EVENING

from .over_the_clouds import over

MOON = (1206, 212, 46)


def build(camera, look_only=False):
    return over(camera, EVENING, MOON)
