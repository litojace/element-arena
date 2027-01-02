"""The town on an evening long before the storm, its windows lit, the Ring at
rest before the low sun (coilworks-evening)."""
from coil_hours import EVENING
from coil_town.power import BOTH

from . import roofs


def build(camera, look_only=False):
    roofs.stand(camera, BOTH, live=False)
    EVENING.light()
    return camera
