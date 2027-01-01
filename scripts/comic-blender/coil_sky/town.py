"""The storm over the town's roofs, the west side lit (coilworks-sky)."""
from coil_hours import STORM
from coil_town.power import WEST

from . import land, roofs


def build(camera, look_only=False, power=WEST):
    roofs.stand(camera, power)
    STORM.light()
    return camera
