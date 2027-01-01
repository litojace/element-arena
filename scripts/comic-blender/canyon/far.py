"""At the canyon's end: the Coliseum with its gate shut, waiting."""
from far_land import Horizon, build_far

from .views import PANEL

HORIZON = Horizon(mesas=(), coliseum=(1800, 24.0, 0.74), clear=((1300, 2300),))


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON)
