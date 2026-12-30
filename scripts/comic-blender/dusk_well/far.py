"""Far off at dusk: a mesa east, lilac hills, behind which the sun goes
down at the road's west end (air.py SUN)."""
from far_land import Horizon, build_far

from .light import dusk
from .views import PANEL

HORIZON = Horizon(
    mesas=((3200, 28.0, 3.4, 2.0, 2.3), (2500, 34.0, 1.5, 1.1, 1.5), (-120, 32.0, 2.4, 1.6, 1.7)),
    amber=((3060, 27.6, 1.4),),
    ranges=((41.0, 1.0, 3.0), (50.0, 1.9, 3.5), (58.0, 2.9, 3.5)),
)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON, light=dusk)
