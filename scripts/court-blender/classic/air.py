"""How the dojo is painted over: a clear warm morning, a little mist between
the far culms."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#dfe9cf", near=0, far=1, least=0, most=0, lift="#080402", warm="#fff8ea",
          pen=0.95, sun=(0.06, 0.05, 0.02), shade=(0.03, 0.02, 0.03), rich=1.02,
          ink=(0.150, 0.085, 0.060), under=0.28)
# The rows over which the mist behind the hall thickens, and how thick it gets.
MIST = (-215.0, -430.0, 0.72)
GRAIN = 0.03
# Boards, posts, tiles and paper are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 50
    veil = np.broadcast_to(MIST[2] * smooth(MIST[0], MIST[1], rows), layer.shape)
    return mix(img, rgb(AIR.haze), veil), veil
