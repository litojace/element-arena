"""From the camp's far side: hazy hills and low mesas either side, and over
the plain between them the Spire Coach Cocoa points at."""
import trailkit  # noqa: F401
import kit
from kinds import THING

from far_land import Horizon, build_far

from .tower import rock, tower
from .views import PANEL

SPIRE = (2268, 21.0, 0.93)  # across, how far, its size
HORIZON = Horizon(
    mesas=((420, 29.0, 3.6, 2.0, 2.0), (1180, 34.0, 1.8, 1.3, 1.45), (3340, 28.0, 3.0, 1.9, 2.1), (2790, 35.0, 1.4, 1.1, 1.4)),
    amber=((520, 28.6, 1.4), (3260, 27.6, 1.4)),
    clear=((1990, 2550),),
)


def spire(land):
    unit, away, size = SPIRE
    x, y, z = land.on(*land.camera.spot(unit, away))
    kit.stand(rock(), (x, y, z - 0.02), size, 0.0, THING)
    kit.stand(tower(), (x, y, z + 0.27), size, 0.0, THING)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON, spire)
