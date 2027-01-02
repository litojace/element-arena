"""Rain far off under a zone's clouds: slanting curtains of it, painted and still."""
import courtkit  # noqa: F401
import numpy as np
import world_noise as wn
from kinds import GROUND, THING
from noise import mix, rgb, smooth

from .cloudsea import SUNK

LEAN = 0.28            # how far it drives to the left on its way down
WIDE, LONG = 6, 90    # a streak (px): broad enough to look alike in a soft picture and a sharp one


def curtains(layer, img, colour, strong, seed):
    """Over the clouds and behind all that stands there."""
    x, y = np.broadcast_arrays(layer.cols(), layer.rows())
    along = x + y * LEAN
    streaks = smooth(0.50, 0.86, wn.at(along, y * WIDE / LONG, WIDE, seed, 2))
    where = smooth(0.42, 0.66, wn.at(along, y * 0.35, 260, seed + 1, 2))
    up = layer.up()
    stands = (layer.kind == THING) * smooth(SUNK[1], SUNK[0], up)
    platform = (layer.kind == GROUND) & (up > -40)     # the land below is ground too, far lower
    open_ = (1 - stands) * ~platform
    return mix(img, rgb(colour), (strong * streaks * where * open_).astype(np.float32))
