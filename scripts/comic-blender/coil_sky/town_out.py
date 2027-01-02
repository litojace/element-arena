"""The same with no window lit (coilworks-sky-out)."""
from coil_town.power import NONE

from . import town


def build(camera, look_only=False):
    return town.build(camera, look_only, NONE)
