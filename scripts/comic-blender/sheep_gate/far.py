"""Beyond the sheep gate: lilac ranges and low mesas, and nothing else to
look at. The sky over them is where the film's lines stand."""
from far_land import Horizon, build_far

from .views import PANEL

HORIZON = Horizon(
    mesas=((520, 30.0, 2.6, 1.8, 1.9), (1130, 34.0, 1.5, 1.2, 1.25), (2480, 33.0, 2.0, 1.4, 1.5), (3080, 28.5, 2.6, 1.7, 2.1)),
    amber=((600, 29.6, 1.3), (3020, 28.1, 1.5)),
    clear=((1380, 2200),),
)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON)
