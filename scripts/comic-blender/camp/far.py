"""Behind the camp: the two red cliffs of Echo Canyon with its mouth between
them, the way winding in between lower walls, further and further off. No
Coliseum: it stands at the canyon's other end."""
from far_land import Horizon, build_far

from .views import PANEL

HORIZON = Horizon(
    mesas=((1090, 25.5, 6.1, 2.6, 2.95), (2740, 24.5, 5.4, 2.5, 2.75),   # the two cliffs
           (2200, 30.0, 1.7, 1.2, 2.55), (1690, 33.0, 1.7, 1.2, 2.45), (2060, 37.0, 1.6, 1.2, 2.2),  # the way's walls
           (-260, 30.0, 2.0, 1.6, 2.2), (3850, 30.0, 1.7, 1.5, 2.3)),
    amber=((840, 25.3, 1.7), (1500, 25.0, 1.4), (2560, 24.4, 1.5), (3020, 24.4, 1.8)),
    clear=((1500, 2350),),
)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON)
