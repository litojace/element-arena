"""A bucket stuck fast to a magnet's pole, close to us, bottom left
(magnet-bucket)."""
import math

import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks import palette as P
from coilworks.props import tin_bucket
from kinds import THING
from kit import Shape, hue

from .views import PANEL

AWAY, ROW = 3.0, 648
POLE, END = 190, 256                        # where the red stops, and the steel
THICK = 0.135


def build(camera, look_only=False):
    at = lambda unit: PANEL.spot(unit, AWAY)[0]
    z = PANEL.eye + (PANEL.horizon - ROW) * AWAY / PANEL.focal
    s = Shape("near-pole", 5)
    turned = lambda a, b, r: s.tube([(at(a), AWAY, z), (at(b), AWAY, z)], r, 40)
    s.use(hue("#d9503f", second="#ef8468", rough=0.4, mottle=0.14, worn=0.4, vary=0))
    turned(-160, POLE, THICK)
    s.use(P.steel(1))
    turned(POLE - 6, END, THICK * 1.02)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    o = kit.stand(tin_bucket(3), (at(END), AWAY, z), 0.96, 0, THING)
    o.rotation_mode = "ZYX"
    o.rotation_euler = (0, math.pi / 2, math.pi / 2)       # on its side, its handle hanging
    STORM.light()
    return camera
