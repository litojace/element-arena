"""The barrier close by, along the frame's foot: its copper pipe in steel
clamps, the parapet's edge under it."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks import palette as P
from kinds import THING
from kit import Shape

from .views import PANEL

AWAY, ROW, THICK = 3.0, 843, 18                             # the pipe's middle, and half its height


def build(camera, look_only=False):
    unit = AWAY / PANEL.focal
    high = lambda row: PANEL.eye + (PANEL.horizon - row) * unit
    s = Shape("near-cap", 6)
    s.use(P.copper()).tube([(-2.2, AWAY, high(ROW)), (0, AWAY, high(ROW)), (2.2, AWAY, high(ROW))], THICK * unit, 24)
    s.use(P.steel(2)).box((0, AWAY + 0.05, high(930)), (4.4, 0.16, 110 * unit), 0.010)
    s.use(P.steel(1)).box((0, AWAY + 0.03, high(876)), (4.4, 0.20, 12 * unit), 0.004)
    for x in range(160, 3600, 480):
        at = PANEL.spot(x, AWAY)[0]
        s.use(P.steel(1)).tube([(at - 24 * unit, AWAY, high(ROW)), (at + 24 * unit, AWAY, high(ROW))], (THICK + 5) * unit, 24)
        for u in (-15, 15):
            s.use(P.iron()).ball((at + u * unit, AWAY - (THICK + 4) * unit, high(ROW)), 5 * unit, (1, 0.6, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    STORM.light()
    return camera
