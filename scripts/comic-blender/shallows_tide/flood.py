"""The same Flats under the tide (shallows-flood): sea from the boardwalk's
posts out, the sand showing pale through it here and there."""
import trailkit  # noqa: F401
import numpy as np
import water
from noise import mix, rgb, smooth
from shallows import palette as P

import sea
import world_noise as wn
from shallows_light import daylight


def swell(x, y, unit, away):
    """Its colour by how deep it lies over the banks, and the crests of low
    waves running in, broken along their length."""
    deep = 0.16 + 0.15 * smooth(0.34, 0.66, wn.at(x / 2.4, y, 1.8, 441, 4))
    col = water.depths(deep, P.SEA)
    row = 1885 / away
    crest = wn.at(x / 3.2, y, 0.62, 442, 4)
    foam = smooth(0.655, 0.70, crest) * 0.55 * smooth(4.0, 6.5, away)
    glint = smooth(0.70, 0.75, wn.at(unit / 60, row / 3.0, 1.0, 443, 3)) * 0.4
    return mix(col, rgb("#c9f0e4"), smooth(0.56, 0.66, crest) * 0.22), np.maximum(foam, glint)


def build(camera, look_only=False):
    sea.pour(camera, (3.4, 27.0), -0.05, swell, name="flood", nets=(2.2, 4.5))
    daylight()
    return camera
