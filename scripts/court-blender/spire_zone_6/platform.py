"""The sixth zone's platform: dark basalt, worn petals of flame in dull ember gold
and copper round the ring, a small one in each corner, and lamps in the coping that light the stones before them."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from spire.inlay import along, left_of, round_the_ring, rounded, within
from spire.lamps import lamplight
from spire.lanterns import HUNG
from spire.paving import SQUASH, Floor, over_land

from .palette import P

DEEP = "#2a161c", "#4a2628"  # the black slopes far down
# Small flames let into the stone: x, y of the foot, px high. None where a fight starts.
FLAMES = (246, 206, 58), (1354, 206, 58), (246, 712, 58), (1354, 712, 58)


# One flame, from its foot up, of its height: a round belly, a small tongue each way
# and a tall one that leans. The third value: a corner.
FLAME = rounded(((0, 0), (0.24, 0.08), (0.35, 0.27), (0.33, 0.44), (0.38, 0.62, 1), (0.22, 0.49, 1), (0.19, 0.64), (0.09, 0.82), (0.11, 1.0, 1), (-0.08, 0.82), (-0.14, 0.62), (-0.20, 0.45, 1), (-0.30, 0.54, 1), (-0.36, 0.34), (-0.25, 0.09)))
HEART = rounded(((0, 0.10), (0.13, 0.17), (0.12, 0.31), (0.03, 0.50, 1), (-0.05, 0.36), (-0.13, 0.25), (-0.10, 0.14)))
HALF = 1.1   # half as wide as the line


def flames(x, y, colour):
    for a, b, tall in FLAMES:
        u, v = np.broadcast_arrays((x - a) / tall, (b - y) / SQUASH / tall)
        here = (np.abs(u) < 0.6) & (np.abs(v - 0.5) < 0.7)
        if not here.any():
            continue
        gold = np.zeros(u.shape)
        u, v = u[here], v[here]
        line = smooth(HALF + 0.5, HALF - 0.5, along(u, v, FLAME) * tall)
        heart = np.where(within(u, v, HEART), 1, smooth(0.8, -0.2, along(u, v, HEART) * tall))
        gold[here] = np.maximum(line, heart)
        colour = mix(colour, rgb(P.vein), 0.92 * gold)
    return colour


PETALS = 104, 62   # how long a petal of flame is, every other one (px)
COPPER = "#8f5c3c"


def petals(x, y, colour):
    """Flames round the ring, each on its own: copper between lines of dull gold,
    flat in the stone and worn through in patches."""
    k, off, out = round_the_ring(x, y, 16, np.pi / 16)
    x, y = np.broadcast_arrays(x, y)
    here = (out > 2) & (out < PETALS[0] + 10)
    if not here.any():
        return colour
    tall = np.where(k % 2 == 0, *PETALS)[here]
    u, v = (off * np.where(k % 4 < 2, 1, -1))[here] / tall, (out[here] - 8) / tall
    left = left_of(x, y, 61)[here]
    copper, line = np.zeros(here.shape), np.zeros(here.shape)
    copper[here] = within(u, v, FLAME) * 0.62 * left
    line[here] = np.maximum(smooth(HALF + 0.9, HALF - 0.3, along(u, v, FLAME) * tall), within(u, v, HEART) * 0.8) * left
    colour = mix(colour, rgb(COPPER), copper)
    return mix(colour, rgb(P.vein), 0.9 * line)


def yard(x, y, colour):
    return lamplight(P, x, y, petals(x, y, flames(x, y, colour)), 0.6, inward=46, hung=HUNG)


FLOOR = Floor(P, light=((120, 360, 560, 700, 960), (0.94, 1.0, 0.98, 0.93, 0.87)), inlay=yard, joint=0.96)
lie = over_land(FLOOR, DEEP)
