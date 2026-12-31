"""How the canyon is painted over: warm light, a little dust in the air over
what lies beyond the first cliff, and more the further off it is, until land
and sky are one."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#f3d9bb", near=0, far=1, least=0, most=0, lift="#0a0400", warm="#fff3df",
          pen=0.95, sun=(0.05, 0.05, 0.02), shade=(0.03, 0.01, 0.05), rich=0.96, under=0.30)
# The rows over which the dust thickens, and how thick it gets.
DUST = (-90.0, -300.0, 0.46)
# The same for the last mesas, and for the land behind them, which it takes whole.
FAR_DUST, SKYLINE_DUST = (-296.0, -440.0, 0.62), (-258.0, -330.0, 1.0)
SKY = "#f7e3c8"
GRAIN = 0.075


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 30
    thick = lambda near, far, most: np.broadcast_to(most * smooth(near, far, rows), layer.shape)
    veil = thick(*DUST)
    img = mix(img, rgb(AIR.haze), veil)
    beyond = np.where(layer.kind == GROUND, thick(*SKYLINE_DUST), thick(*FAR_DUST))
    return mix(img, rgb(SKY), beyond), np.maximum(veil, beyond)
