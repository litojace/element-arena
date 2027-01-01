"""The town from above when everybody has it (coilworks-whole)."""
from coil_hours import CLEAR
from coil_town.power import BOTH

from . import town


def build(camera, look_only=False):
    town.stand(BOTH, CLEAR, climbed=True)
    return camera
