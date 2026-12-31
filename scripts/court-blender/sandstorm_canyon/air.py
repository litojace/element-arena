"""How the canyon is painted over: warm light, and a little dust in the air
over what lies beyond the first cliff."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#f3d9bb", near=0, far=1, least=0, most=0, lift="#0a0400", warm="#fff3df",
          pen=0.95, sun=(0.10, 0.07, 0.02), shade=(0.03, 0.01, 0.05), rich=1.04, under=0.30)
# The rows over which the dust thickens, and how thick it gets.
DUST = (-90.0, -300.0, 0.46)


def air(layer, img):
    near, far, most = DUST
    veil = most * smooth(near, far, layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 30)
    veil = np.broadcast_to(veil, layer.shape)
    return mix(img, rgb(AIR.haze), veil), veil
