"""The floor people fight on: the columns' tops, worn flat and smooth by feet.
Nearly one tone, its seams cooled and dark, so nothing on it reads as a mark."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import litter, plan
from .columns import SQUASH, cells, roll

F = np.float32


def noise(x, y, wide, seed, octaves=3):
    return wn.at(x, y / SQUASH, wide, 4200 + seed, octaves)


def tops(x, y, lived_in=True):
    shift = 3.0 * (noise(x, y, 46, 1) - 0.5)
    edge, i, j = cells(x + shift, y + shift)
    broad, mid, fine = noise(x, y, 380, 2), noise(x, y, 70, 3), noise(x, y, 7, 4)
    colour = np.stack([rgb(c) for c in P.FLOOR]).astype(F)[(roll(i, j, 5) * 2.999).astype(int)]
    # Each top is worn a little hollow, and leans a hair its own way.
    worn = smooth(0, 30, edge)
    shade = 1 + 0.05 * (broad - 0.5) + 0.10 * (mid - 0.5) + 0.07 * (fine - 0.5) + 0.05 * (roll(i, j, 7) - 0.5) - 0.03 * worn
    # A thin worn lip along the seam catches the light; the seam itself is dark.
    lip = smooth(2.0, 4.0, edge) * smooth(9.0, 5.0, edge) * (0.5 + 0.8 * mid)
    colour = mix(colour * shade[..., None], rgb(P.LIT), 0.15 * lip + 0.10 * smooth(0.45, 0.75, mid))
    colour = mix(colour, rgb(P.SEAM), 0.60 * smooth(2.6, 0.5, edge))
    if lived_in:
        colour = litter.over(x, y, colour, edge, broad * 0.4 + mid * 0.6)
    # A few tops stand a hair higher or lower: the light finds their edges.
    chance = roll(i, j, 9)
    step = plan.UNEVEN * ((chance > 0.80) * 1.0 - (chance < 0.18) * 1.0)
    return 1.4 * worn + step * smooth(0.5, 6, edge) - 2.2 * smooth(3.4, 0.4, edge) + 1.0 * (mid - 0.5), colour


def lie(x, y, layout, dressed):
    up, colour = tops(x, y)
    far = smooth(0, 3, np.maximum.reduce([-x, x - 1600, -y, y - 900]))
    # In front, where the floor ends, the columns' own sides go down, joints and all.
    side = tops(x, np.minimum(y, 894.0), lived_in=False)[1] * 0.92
    colour = np.where((y > 894)[..., None], side, colour)
    return (up * (1 - far) + plan.BELOW * far).astype(F), mix(colour, rgb(P.DEEP), far * (y < 890)).astype(F)
