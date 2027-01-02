"""The bright garden in the Glare (shade-far)."""
from promenade_hours import GLARE

from . import garden


def build(camera, look_only=False):
    garden.stand(2480, True)
    GLARE.light(1.15)
    return camera
