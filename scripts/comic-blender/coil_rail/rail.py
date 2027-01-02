"""One wet rail close by, its fellow, the stones they lie in (rail-close)."""
from coil_hours import STORM
from coil_town import sheen

from . import ballast, line
from .views import PANEL


def build(camera, look_only=False):
    ballast.lay()
    line.stand()
    sheen.under(STORM, PANEL, 1.2)
    return camera
