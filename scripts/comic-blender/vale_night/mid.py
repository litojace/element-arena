"""The road at night: the day's own (trails_end/mid.py), by the moon, with the
farms' windows lit. Whoever carries a lamp stands in lit.py."""
import trailkit  # noqa: F401
import lamps
import trails_end.mid as day
from kinds import THING
from standing import Place
from trails_end import ground

from .light import moonrise
from .views import PANEL
from .windows import farm_window, mill_window


def build(camera, look_only=False):
    day.build(camera, look_only)
    p = Place(PANEL, ground)
    unit, away, size, turn = day.MILL
    p.stand(mill_window, 1, unit, away, size, turn, THING)
    for unit, away, size, turn in day.FARMS:
        p.stand(farm_window, 1, unit, away, size, turn, THING)
    moonrise()
    lamps.kindle()
    return camera
