"""How the glasshouse is painted over: clear noon light, a thin warm pen."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#e4ecdc", near=0, far=1, least=0, most=0, lift="#0a0602", warm="#fff8e6",
          pen=0.80, sun=(0.04, 0.045, 0.02), shade=(0.02, 0.02, 0.045), rich=0.98, under=0.28)
# The rows over which the garden behind the house fades into the sky.
PLAIN = (-90.0, -250.0)
SKY_LOW, SKY_HIGH = "#e6eee0", "#a9d0dc"
GRAIN = 0.018


def air(layer, img):
    rows = np.broadcast_to(layer.rows(), layer.shape)
    sky = mix(rgb(SKY_LOW), rgb(SKY_HIGH), smooth(-230, -440, rows))
    veil = np.where(layer.kind == GROUND, smooth(*PLAIN, rows), 0).astype(np.float32)
    return mix(img, sky.astype(np.float32), veil), veil
