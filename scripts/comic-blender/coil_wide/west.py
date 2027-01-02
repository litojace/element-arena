"""The town from above when the west side has the current (coilworks-west)."""
from coil_hours import STORM
from coil_town.power import WEST

from . import town


def build(camera, look_only=False):
    town.stand(WEST, STORM)
    return camera
