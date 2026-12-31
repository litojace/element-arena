"""Where the ram has charged the pillars, the floor split along its joints, and
amber welled up in them: bright at the foot that was struck, soon run out."""
import math

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P

F = np.float32
SQUASH = 0.65
# Which pillars (as the layout lists them), which side was struck (degrees
# round, 0 is right, 90 toward us), and how far the amber ran (px): never out
# of the pillar's own shade, or its glow could be taken for a warning.
STRUCK = (0, 8, 46), (1, 12, 46), (3, 5, 44), (4, 12, 50)


def _reach(x, deep, layout):
    """How much amber a joint at each point holds, 0 to 1."""
    most = np.zeros(x.shape, F)
    for which, side, far in STRUCK:
        o = layout["cover"][which]
        way = math.radians(side)
        cx = o["x"] + o["w"] / 2 + math.cos(way) * o["w"] * 0.5
        cy = (o["y"] + o["h"]) / SQUASH - 26 + math.sin(way) * 26
        most = np.maximum(most, smooth(far, far * 0.35, np.hypot(x - cx, deep - cy)))
    # It didn't fill every joint, nor any to the brim.
    return most * smooth(0.40, 0.56, wn.at(x, deep, 46, 761, 3))


def veins(x, y, layout, colour, up, seam):
    """The floor with amber in its seams (`seam`: 1 in the middle of a joint
    or a crack, 0 on the slab)."""
    full = _reach(x, y / SQUASH, layout)
    laid = full * smooth(0.25, 0.75, seam)
    colour = mix(colour, rgb(P.VEIN), laid)
    colour = mix(colour, rgb(P.VEIN_LIT), 0.5 * full * smooth(0.70, 1.0, seam))
    return colour, up + 0.7 * laid
