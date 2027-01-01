"""Toy Box: a child's playroom, and the fighters as small as its toys. A felt
play rug lies on honey boards; behind it a low shelf of toys under the
wallpapered wall and its two windows; toward us more boards."""
import courtkit  # noqa: F401
import numpy as np
from light import Light
from noise import mix, rgb

import world_noise as wn

from . import beyond, boards, box, rug, shelf, train, wall
from . import palette as P
from .cover import cover  # noqa: F401

LIGHT = Light(sun=1.9, sun_colour="#fff0d6", soft=0.07, sky=0.72, sky_colour="#d3dcf2", front=1.2, front_colour="#ffeedd")


def lie(x, y, layout, dressed):
    """The rug's wool; round it the dark under the boards."""
    on_rug = (x > rug.X0 + 8) & (x < rug.X1 - 8) & (y > rug.Y0 + 8) & (y < rug.Y1 - 8)
    worn = wn.at(x, y, 190, 311, 3)
    wool = mix(rgb(P.WOOL_SHADE), rgb(P.WOOL), np.clip(worn * 1.6 - 0.2, 0, 1))
    seam = rug.quilted(x, y)
    wool = mix(wool, rgb(P.QUILT), 0.42 * seam ** 6)
    return np.where(on_rug, rug.TOP - rug.DEEP * seam ** 2, -4.0), np.where(on_rug[..., None], wool, rgb(P.SEAM))


def stand_round(layout, part):
    if part == "cover":
        return
    wide = part == "around"
    boards.lay((-860, 2460, -60, 1700) if wide else (-60, 1660, -60, 1060))
    rug.spread(layout)
    wall.stand()
    shelf.stand()
    beyond.stand()
    train.tracks(layout)
    if part == "dress" and "comes" in layout:
        box.hatch(layout["cover"][layout["comes"]], rug.TOP)
