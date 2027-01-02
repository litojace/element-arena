"""The town from above when nobody has it (coilworks-out)."""
from coil_hours import STORM
from coil_town.power import NONE

from . import town


def build(camera, look_only=False):
    town.stand(NONE, STORM)
    return camera
