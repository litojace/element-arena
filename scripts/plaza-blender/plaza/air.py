"""How the Plaza is painted over: a clear morning, no haze, a light pen."""
import plazakit  # noqa: F401
import numpy as np
from paint import Air

AIR = Air(haze="#ffffff", near=0, far=1, least=0, most=0, lift="#050402", warm="#fffaf0",
          pen=0.8, sun=(0.03, 0.03, 0.01), shade=(0.01, 0.01, 0.03), rich=1.02, under=0.30, wander=0.7)


def air(layer, img):
    return img, np.zeros(layer.shape, np.float32)
