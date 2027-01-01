"""The fifth zone's platform: champagne stone with small suns let into it in dull
gold. Few and thin: a danger line is gold as well."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#5f8f8c", "#a9c8c0"  # gardens far down in the morning haze
# The suns: x, y, px across. None where a fight starts.
SUNS = (246, 190, 30), (1354, 190, 30), (246, 692, 30), (1354, 692, 30), (664, 104, 17), (936, 800, 17)


def suns(x, y, colour):
    """A round face, a thin ring and twelve rays between two rings."""
    for a, b, r in SUNS:
        dx, dy = x - a, (y - b) / SQUASH
        far, turn = np.hypot(dx, dy) / r, np.arctan2(dy, dx)
        px = 1 / r
        ray = np.abs(((turn / (2 * np.pi) * 12) + 0.5) % 1 - 0.5) * 2 * np.pi / 12 * far   # across it, of r
        wide = 0.15 * np.clip((0.98 - far) / 0.44, 0, 1)
        lines = np.maximum(smooth(px, -px * 0.2, np.abs(far - 0.42) - 0.03), smooth(px, -px * 0.2, ray - wide) * (far > 0.52) * (far < 1))
        face = smooth(0.30 + px, 0.30 - px, far)
        gold = np.maximum(lines, face)
        colour = mix(colour, rgb(P.joint), 0.34 * smooth(1.0 + 5 * px, 1.0, far) * (1 - gold))
        colour = mix(colour, rgb(P.vein), 0.94 * gold)
    return colour


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 0.95, 0.92, 0.85, 0.79)), inlay=suns, joint=0.92)
lie = over_land(FLOOR, DEEP)
