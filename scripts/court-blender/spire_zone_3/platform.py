"""The third zone's platform: dark slate with ink in its joints, a little moss
toward the edge, a few leaves the wind left in the corners, and lamps in the
coping that light the stones before them."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.lamps import lamplight
from spire.paving import SQUASH, Floor, over_land
from spire.weather import damp, mossy

from .palette import P

DEEP = "#141a34", "#1f2846"
WET, MOSS = "#2c333e", "#56694f"
# Ginkgo leaves: x, y, px across, which way they lie (of a turn), how old.
LEAVES = (
    (104, 96, 15, 0.12, 0.2), (128, 116, 11, 0.64, 0.7), (1492, 104, 14, 0.35, 0.4), (1466, 90, 10, 0.86, 0.9),
    (112, 800, 14, 0.48, 0.6), (1484, 806, 15, 0.05, 0.1), (1456, 818, 10, 0.72, 0.8),
)
GOLD, OLD = "#b9974e", "#7d6a48"


def leaves(x, y, colour):
    """Little fans with a notch, lying flat, each with its thin stalk."""
    for a, b, wide, way, age in LEAVES:
        dx, dy = (x - a) / wide, (y - b) / SQUASH / wide
        t = way * 2 * np.pi
        across, up = dx * np.cos(t) - dy * np.sin(t), dx * np.sin(t) + dy * np.cos(t)
        far, turn = np.hypot(across, up), np.arctan2(across, up)
        notch = 0.16 * smooth(0.22, 0.0, np.abs(turn))
        fan = smooth(0.05, -0.05, far - 0.92 - 0.04 * np.cos(turn * 9) + notch) * smooth(1.12, 0.98, np.abs(turn)) * smooth(0.02, 0.10, far)
        stalk = smooth(0.085, 0.03, np.hypot(across - 0.10 * up * up, up - np.clip(up, -0.72, 0.1)))
        leaf = mix(rgb(GOLD), rgb(OLD), age) * (0.90 + 0.16 * np.cos(turn * 21))[..., None]
        shade = smooth(0.26, -0.04, np.hypot(across - 0.09, up + 0.06) - 0.86) * smooth(1.35, 1.0, np.abs(turn))
        colour = mix(colour, rgb(P.joint), 0.45 * shade)
        colour = mix(colour, leaf, np.maximum(fan, stalk))
    return colour


# Under the lanterns at the two corners behind, and as far in at those before us.
HUNG = (98, 92), (1502, 92), (98, 814), (1502, 814)


def yard(x, y, colour):
    return leaves(x, y, lamplight(P, x, y, mossy(x, y, damp(x, y, colour, WET), MOSS), strong=1.6, inward=60, reach=124, hung=HUNG))


FLOOR = Floor(P, light=((110, 200, 360, 560, 700, 960), (0.70, 0.65, 0.68, 0.70, 0.70, 0.67)), inlay=yard, joint=0.96)
lie = over_land(FLOOR, DEEP)
