"""A coil close by at the frame's left, silent."""
import trailkit  # noqa: F401
from coil_hours import STORM
from coil_town import coils

from .views import PANEL

UNIT, ROW, TALL = 270, 890, 820


def stand(live):
    away = PANEL.away_at(ROW)
    k = TALL * away / PANEL.focal / 1.97
    x, y = PANEL.spot(UNIT, away + 0.26 * k)
    coils.stand(7, (x, y, 0), k, live, reach=0.42, many=7, start=0.16)
    STORM.light(0.72)                                      # its own lamp does the rest: a dark side


def build(camera, look_only=False):
    stand(False)
    return camera
