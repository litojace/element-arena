"""Behind the square: mesas either side, and the Coliseum down the road, its
great gate open or shut (`far_shut`)."""
from far_land import Horizon, build_far

from .views import PANEL

HORIZON = Horizon(
    mesas=((150, 27.0, 4.2, 2.2, 3.0), (860, 33.0, 2.0, 1.4, 2.2), (3480, 27.0, 4.0, 2.0, 3.1), (2790, 33.5, 2.2, 1.4, 2.4)),
    amber=((420, 26.7, 1.7), (3230, 26.7, 1.7)),
    coliseum=(2070, 20.0, 0.86),
    clear=((1560, 2580),),
)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON)
