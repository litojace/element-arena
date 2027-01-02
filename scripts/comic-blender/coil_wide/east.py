"""The town from above when the east side has it (coilworks-east)."""
from coil_hours import STORM
from coil_town.power import EAST

from . import town


def build(camera, look_only=False):
    town.stand(EAST, STORM)
    return camera
