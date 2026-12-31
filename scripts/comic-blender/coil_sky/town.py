"""The storm over the town's roofs, the west side lit (coilworks-sky)."""
from coil_hours import STORM
from coil_town import thunder
from coil_town.power import WEST

from . import land, roofs


def build(camera, look_only=False, power=WEST):
    thunder.ceiling(camera)
    roofs.stand(camera, power)
    land.forks(land.NEAR_FORKS)
    STORM.light()
    return camera
