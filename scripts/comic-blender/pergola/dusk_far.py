"""The garden with the day going out of it (shade-dusk-far)."""
from promenade_hours import AFTERGLOW

from . import garden


def build(camera, look_only=False):
    garden.stand(1468, False, (150, 640, 990, 1950, 2990, 3420))   # none before the Atrium
    AFTERGLOW.light(0.42)
    return camera
