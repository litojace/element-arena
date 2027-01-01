"""The crocheted doily under the mixing bowl, flat on the stone, its middle the
middle of the court."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from game_view import GROUND_Y

from . import palette as P

MIDDLE = 800, 450
REACH = 146          # px from the middle to the tips of its scallops
PETALS = 20


def doily(x, y, colour):
    a, b = x - MIDDLE[0], (y - MIDDLE[1]) / GROUND_Y
    r = np.hypot(a, b)
    if r.min() > REACH + 8:
        return colour
    turn = np.arctan2(b, a) / (2 * np.pi)
    # Across one petal: -1 to 1, 0 down its middle.
    petal = lambda n, shift=0.0: 2 * np.abs((turn * n + shift) % 1 - 0.5)
    mid = 1 - petal(PETALS)
    rim = REACH - 11 * mid ** 2
    cloth = smooth(rim + 1, rim - 1, r)
    # Openings in the crochet: round ones by the rim, drops further in, a mesh.
    wide = 2 * np.pi * r / PETALS
    eye = np.hypot(mid * wide / 2, r - 122) - 9.5
    drop = np.hypot((1 - petal(PETALS, 0.5)) * wide / 2 * 1.5, (r - 97) * 0.62) - 8.0
    mesh = np.hypot((1 - petal(PETALS * 2)) * wide / 4, r - 75) - 4.2
    open_ = np.maximum.reduce([smooth(1, -1, eye), smooth(1, -1, drop), smooth(1, -1, mesh)])
    # The rounds it was worked in, as soft ridges.
    ridge = np.cos(2 * np.pi * r / 7.5)
    thread = mix(rgb(P.LACE), rgb("#d8c9b6"), 0.35 * smooth(0.2, -1, ridge))
    shade = smooth(rim + 7, rim, np.hypot(a - 2, b - 2)) * (1 - cloth)
    colour = mix(colour, rgb("#a8917f"), 0.30 * shade + 0.0)
    colour = mix(colour, rgb("#b9a594"), 0.22 * open_ * cloth)
    return mix(colour, thread, 0.72 * cloth * (1 - open_))
