"""How the coliseum is painted over: warm light and a thin pen."""
import courtkit  # noqa: F401
import numpy as np
from paint import Air

AIR = Air(haze="#f3d9bb", near=0, far=1, least=0, most=0, lift="#0a0400", warm="#fff3df",
          pen=0.95, sun=(0.05, 0.05, 0.02), shade=(0.03, 0.01, 0.05), rich=0.96, under=0.30)
GRAIN = 0.035


def air(layer, img):
    return img, np.zeros(layer.shape, np.float32)
