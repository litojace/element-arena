"""The works' floor by its stage (coilworks-floor)."""
import trailkit  # noqa: F401
from coil_hours import STORM
from coilworks import palette as P
from lantern_yard.lamps import glow

from . import machines, shed, stage
from .views import WALL


def build(camera, look_only=False):
    shed.stand()
    machines.stand()
    stage.stand()
    for unit in (640, 2960):                                # a caged lamp over each transformer
        glow((shed.at(unit), WALL - 1.6, 2.3), 34, P.BULB, 0.25)
    for unit, colour in ((250, "#6f9cff"), (1300, "#6f9cff"), (2300, "#ffc04e"), (3350, "#ffc04e")):
        glow((shed.at(unit) * 0.8, WALL - 4.5, 3.6), 60, colour, 1.2)
    STORM.light()
    return camera
