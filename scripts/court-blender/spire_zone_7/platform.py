"""The seventh zone's platform: storm-gray slate, with thin lines of dull copper
let into it. Each runs out from near the ring, turns twice and ends in a stud."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.inlay import along
from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#10131c", "#1d2330"  # the dark slopes far down
# The copper's ways, in the floor's own px from the middle, for one corner; the
# other three are its mirror. It keeps clear of where a fight starts.
WAYS = (
    ((164, 0), (300, 0), (362, 62), (470, 62), (520, 112)),
    ((84, 102), (84, 236), (136, 288), (136, 340)),
)
HALF, STUD = 1.5, 5.5       # half as wide as a line, and a stud's radius


def copper(x, y, colour):
    u, v = np.abs(x - 800), np.abs(y - 450) / SQUASH - 46
    for way in WAYS:
        end = np.hypot(u - way[-1][0], v - way[-1][1]) - STUD
        near = np.minimum(along(u, v, way) - HALF, end)
        colour = mix(colour, rgb(P.joint), 0.6 * smooth(2.8, 0.8, near))
        colour = mix(colour, rgb(P.vein), 0.94 * smooth(0.6, -0.5, near))
        colour = mix(colour, rgb(P.stud), 0.5 * smooth(-1.5, -3.5, end))
    return colour


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 1.03, 1.02, 0.94, 0.86)), inlay=copper, joint=0.96)
lie = over_land(FLOOR, DEEP)
