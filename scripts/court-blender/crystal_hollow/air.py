"""How the hollow is painted over: cool light, and a blue-violet mist that
thickens over the upper lake until the hall's end is lost in it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#6f6aa6", near=0, far=1, least=0, most=0, lift="#04030c", warm="#fbf6ff",
          pen=0.95, sun=(0.05, 0.05, 0.05), shade=(0.01, 0.01, 0.05), rich=1.02, under=0.30, ink=(0.075, 0.055, 0.115))
# The rows over which the mist thickens, and how thick it gets.
MIST, END = (-150.0, -300.0, 0.42), (-290.0, -440.0, 0.80)
GRAIN = 0.045


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 40
    thick = lambda near, far, most: np.broadcast_to(most * smooth(near, far, rows), layer.shape)
    veil = np.maximum(thick(*MIST), thick(*END))
    return mix(img, rgb(AIR.haze), veil), veil
