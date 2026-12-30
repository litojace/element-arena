"""Far off at dusk: a mesa east, lilac hills, and the sun half down behind
them at the road's west end."""
import trailkit  # noqa: F401
import kit
from kinds import FIRE

from far_land import Horizon, build_far

from .light import dusk
from .views import PANEL

SUN = (810, 398, 66)  # across, its row, how big in units
HORIZON = Horizon(
    mesas=((3200, 28.0, 3.4, 2.0, 2.3), (2500, 34.0, 1.5, 1.1, 1.5), (-120, 32.0, 2.4, 1.6, 1.7)),
    amber=((3060, 27.6, 1.4),),
    ranges=((41.0, 1.0, 3.0), (50.0, 1.9, 3.5), (58.0, 2.9, 3.5)),
)


def setting_sun(land):
    unit, row, big = SUN
    away = 70.0
    view = land.camera
    x, y = view.spot(unit, away)
    s = kit.Shape("sun", 1)
    s.use(kit.painted("sun", "#fff0c4", glow=3.0, worn=0, mottle=0)).ball((0, 0, 0), big * away / view.focal, (1, 0.05, 1), 5)
    kit.stand(s.mesh(), (x, y, view.eye + (view.horizon - row) * away / view.focal), index=FIRE)


def build(camera, look_only=False):
    return build_far(PANEL, camera, HORIZON, setting_sun, light=dusk)
