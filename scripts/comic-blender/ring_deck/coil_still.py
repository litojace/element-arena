"""A coil close by at the frame's left, silent."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks.machines import CROWN, coil
from coilworks.sparks import licks
from kinds import THING

from .views import PANEL

UNIT, ROW, TALL = 270, 890, 820


def stand(live):
    away = PANEL.away_at(ROW)
    k = TALL * away / PANEL.focal / 1.97
    x, y = PANEL.spot(UNIT, away + 0.26 * k)
    kit.stand(coil(7, core=True, live=live), (x, y, 0), k, 0, THING)
    if live:
        licks((x, y - 0.1, k * CROWN), 0.42, "west", 97, 7, start=0.16)
    STORM.light()


def build(camera, look_only=False):
    stand(False)
    return camera
