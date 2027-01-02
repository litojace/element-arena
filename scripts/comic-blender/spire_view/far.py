"""From the camp's far side: hazy hills and low mesas either side, and over
the plain between them the Spire Coach Cocoa points at."""
import trailkit  # noqa: F401
from far_land import Horizon, build_far

from .tower import stand_tower
from .views import PANEL

SPIRE = (2268, 26.0, 0.295)  # across, how far, its size
HORIZON = Horizon(
    mesas=((420, 29.0, 3.6, 2.0, 2.0), (1180, 34.0, 1.8, 1.3, 1.45), (3340, 28.0, 3.0, 1.9, 2.1), (2790, 35.0, 1.4, 1.1, 1.4)),
    amber=((520, 28.6, 1.4), (3260, 27.6, 1.4)),
    clear=((1990, 2550),),
)


def spire(land):
    unit, away, size = SPIRE
    x, y, z = land.on(*land.camera.spot(unit, away))
    stand_tower((x, y, z), size)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON, spire)
