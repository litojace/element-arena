"""How the campsite is painted over: clear high light, a thin pen."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#cdb9d6", near=0, far=1, least=0, most=0, lift="#0a0712", warm="#fff0e0",
          pen=0.72, sun=(0.045, 0.03, 0.015), shade=(0.02, 0.012, 0.04), rich=1.02, under=0.30)
GRAIN = 0.020
# Logs, poles and canvas are built: the brush holds still.
WANDER = 0


def air(layer, img):
    """What lies deep fades into the haze the clouds will fill."""
    veil = smooth(-120, -330, layer.up()).astype(np.float32)
    return mix(img, rgb(P.DEEP), veil), veil
