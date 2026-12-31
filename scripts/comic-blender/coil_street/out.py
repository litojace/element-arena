"""The street, no lamp, no window (coilworks-street-out-close)."""
from coil_hours import STORM
from coil_town.power import NONE

from . import street


def build(camera, look_only=False):
    street.stand(NONE)
    STORM.light()
    return camera
