"""The street, the west side has the current (coilworks-street)."""
from coil_hours import STORM
from coil_town.power import WEST

from . import street


def build(camera, look_only=False):
    street.stand(WEST)
    STORM.light()
    return camera
