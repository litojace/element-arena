"""The same by moonlight (plaza-night-tiers)."""
from plaza_hours import NIGHT

from . import tiers


def build(camera, look_only=False):
    return tiers.build(camera, look_only, NIGHT, 0.3)
