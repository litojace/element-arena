"""The end of the tram's overhead wire, close to us (coilworks-wire): it comes
in from the left and is made fast to the last pole."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import track
from kinds import THING
from kit import Shape

from .views import PANEL

AWAY, POLE, REACH = 6.0, 560, -250


def at(unit, row):
    x, y = PANEL.spot(unit, AWAY)
    return x, y, PANEL.eye + (PANEL.horizon - row) * AWAY / PANEL.focal


def build(camera, look_only=False):
    s = Shape("last-pole", 1)
    x, y, foot = at(POLE, 960)
    top = at(POLE, 62)[2]
    s.move((x, y, foot))
    end = track.pole(s, 0, 0, top - foot, REACH * AWAY / PANEL.focal, 0.040)
    s.move()
    end = (x + end[0], y, foot + end[2])
    track.wire(s, at(-60, 144), end, 0.03, 0.010)
    track.wire(s, end, (x, y, end[2] - 0.01), 0.0, 0.010)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    STORM.light()
    return camera
