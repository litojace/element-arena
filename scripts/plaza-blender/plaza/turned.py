"""Round things given in the game's px: a profile of ovals from the foot up."""
import math

import plazakit  # noqa: F401
import numpy as np
from game_view import place


def turned(shape, profile, at=(0, 0), n=96, flutes=None):
    """`profile` is (rx, ry, up) from the foot to the top. `flutes` is (how
    many, how deep, from up, to up): hollows down its side."""
    a = np.linspace(0, math.tau, n + 1)
    rows = []
    for rx, ry, up in profile:
        k = 1.0
        if flutes and flutes[2] <= up <= flutes[3]:
            k = 1 - flutes[1] * (0.5 + 0.5 * np.cos(a * flutes[0]))
        bx, by, bz = place(at[0] + rx * k * np.cos(a), at[1] + ry * k * np.sin(a), np.full(a.shape, float(up)))
        rows.append(list(zip(bx, by, bz)))
    return shape.sheet(rows)
