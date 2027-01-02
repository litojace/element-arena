"""The night of the storm: the magnets have flung the carts against the fence
(magnet-yard)."""
from coil_hours import STORM
from coil_sky import roofs
from coil_town import sheen
from coil_town.power import WEST

from . import yard
from .views import PANEL

HEAP = ((-245, 0.0, 0.0, 0.03, 0), (5, 0.04, 0.0, -0.03, 1), (250, 0.0, 0.0, 0.02, 2), (-125, 0.12, 0.365, 0.10, 1), (128, 0.10, 0.36, -0.14, 0), (12, 0.14, 0.715, 0.42, 0))
MIDDLES = ((510, 1), (3125, -1))
POOLS = ((1010, 800, 160), (2640, 812, 190))


def build(camera, look_only=False):
    yard.stand([(at + way * dx, back, up, -way * tip, (paint + (way < 0)) % 3) for at, way in MIDDLES for dx, back, up, tip, paint in HEAP], 2620, POOLS)
    sheen.mirrored(lambda: roofs.town(PANEL, WEST))
    sheen.under(STORM, PANEL)
    return camera
