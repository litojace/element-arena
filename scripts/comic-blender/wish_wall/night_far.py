"""The same land by night (wish-wall-night-far)."""
from peaks_hours import NIGHT

from .dawn_far import land


def build(camera, look_only=False):
    land(camera, 1.0)
    NIGHT.light(1.4)
    return camera
