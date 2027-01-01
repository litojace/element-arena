"""The seventh zone's platform: storm-gray slate, with thin lines of dull copper
let into it. Each runs out from near the ring, turns twice and ends in a stud."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#10131c", "#1d2330"  # the dark slopes far down
# The copper's ways, in the floor's own px from the middle, for one corner; the
# other three are its mirror. It keeps clear of where a fight starts.
WAY = (196, 0), (300, 0), (362, 62), (470, 62), (520, 112)
HALF = 1.5


def _line(u, v, a, b):
    """How far a point lies from the stretch a-b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = np.clip(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(u - a[0] - t * dx, v - a[1] - t * dy)


def copper(x, y, colour):
    u, v = np.abs(x - 800), np.abs(y - 450) / SQUASH - 46
    near = np.minimum.reduce([_line(u, v, a, b) for a, b in zip(WAY, WAY[1:])])
    line = smooth(HALF + 0.8, HALF - 0.4, near)
    end = np.hypot(u - WAY[-1][0], v - WAY[-1][1])
    ring = smooth(1.6 + 0.8, 1.6 - 0.4, np.abs(end - 9))
    seat = smooth(HALF + 2.6, HALF + 1.0, near) * (end > 8)
    colour = mix(colour, rgb(P.joint), 0.45 * seat)
    return mix(colour, rgb(P.vein), 0.72 * np.maximum(line * (end > 9), ring))


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 1.03, 1.02, 0.94, 0.86)), inlay=copper)
lie = over_land(FLOOR, DEEP)
