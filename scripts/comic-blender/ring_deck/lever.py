"""The lever of switch three close by, at the frame's left, thrown."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks.props import lever
from kinds import THING

from .views import PANEL

UNIT, ROW, TALL = 236, 890, 440


def build(camera, look_only=False):
    away = PANEL.away_at(ROW)
    k = TALL * away / PANEL.focal / 0.90
    kit.stand(lever(5), (*PANEL.spot(UNIT, away + 0.2 * k), 0), k, 0, THING, True)
    STORM.light()
    return camera
