"""The street, the storm over, both sides lit (coilworks-street-whole)."""
from coil_hours import CLEAR
from coil_town.power import BOTH

from . import street


def build(camera, look_only=False):
    street.stand(BOTH)
    CLEAR.light()
    return camera
