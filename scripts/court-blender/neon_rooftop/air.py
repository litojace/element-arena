"""How the roof is painted over: night air, the signs' light in it, and the far
city half gone in the haze."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air, bloom

AIR = Air(haze="#7479b8", near=0, far=1, least=0, most=0, lift="#04040c", warm="#f4f1ff",
          pen=0.95, sun=(0.02, 0.03, 0.05), shade=(0.02, 0.01, 0.05), rich=1.02, bloom=1.5,
          ink=(0.07, 0.065, 0.13), under=0.26)
# The rows over which the haze over the city thickens, and how thick it gets.
HAZE = (-70.0, -400.0, 0.90)
GRAIN = 0.05


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 40
    veil = np.broadcast_to(HAZE[2] * smooth(HAZE[0], HAZE[1], rows), layer.shape)
    return bloom(layer, AIR, mix(img, rgb(AIR.haze), veil)), veil
