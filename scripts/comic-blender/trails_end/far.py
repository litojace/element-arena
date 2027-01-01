"""Far beyond Trail's End: the red mesas with their amber, lilac ranges, and the
Coliseum small on the horizon, its gate shut."""
from far_land import Horizon, build_far

from .views import PANEL

HORIZON = Horizon(
    mesas=((120, 28.0, 4.7, 2.3, 3.05), (890, 26.5, 2.15, 1.5, 2.00), (1190, 34.0, 1.05, 0.9, 1.35),
           (2620, 34.0, 1.3, 1.0, 1.75), (3010, 27.0, 2.3, 1.6, 2.35), (3560, 27.5, 3.4, 2.0, 3.0)),
    amber=((330, 28.0, 1.8), (930, 26.3, 1.45), (2960, 26.8, 1.6)),
    coliseum=(1926, 24.0, 0.86),
    clear=((1496, 2356),),
)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON)
