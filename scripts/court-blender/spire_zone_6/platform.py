"""The sixth zone's platform: dark basalt, thin lines of dull ember gold in a few
of its slabs, and lamps in the coping that light the stones before them."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.lamps import lamplight
from spire.lanterns import HUNG
from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#2a161c", "#4a2628"  # the black slopes far down
# Small flames let into the stone: x, y of the foot, px high. None where a fight starts.
FLAMES = (246, 206, 58), (1354, 206, 58), (246, 712, 58), (1354, 712, 58)


def _leaf(u, v, side, high, lean):
    """A tongue of flame's outline: how far inside it (of the flame) a point lies."""
    t = np.clip(v / high, 0, 1)
    middle = lean * np.sin(t * np.pi * 0.9) + side
    half = 0.24 * high * np.sin(np.pi * t ** 0.62) ** 0.9
    return np.where((v > 0) & (v < high), half - np.abs(u - middle), -1.0)


def flames(x, y, colour):
    for a, b, tall in FLAMES:
        u, v = (x - a) / tall, (b - y) / SQUASH / tall
        px = 1 / tall
        tongues = [_leaf(u, v, 0.0, 1.0, 0.12), _leaf(u, v - 0.02, -0.26, 0.62, -0.08), _leaf(u, v - 0.02, 0.28, 0.52, 0.08)]
        line = np.maximum.reduce([smooth(1.7 * px, 0.7 * px, np.abs(t - 1.7 * px)) for t in tongues])
        colour = mix(colour, rgb(P.vein), 0.92 * line)
    return colour


def yard(x, y, colour):
    return lamplight(P, x, y, flames(x, y, colour), 0.8, inward=46, hung=HUNG)


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 1.0, 0.98, 0.93, 0.87)), inlay=yard, joint=0.96)
lie = over_land(FLOOR, DEEP)
