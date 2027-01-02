"""All of the roof (neon-roof)."""
from coil_hours import STORM
from coil_town import sheen

from . import court, signs, things, towers
from .views import PANEL


def build(camera, look_only=False):
    court.lay()
    signs.stand()
    towers.stand()
    things.stand()
    sheen.under(STORM, PANEL)
    return camera
