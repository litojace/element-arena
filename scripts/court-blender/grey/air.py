"""Clear air, no haze: grey solids as they are."""
import courtkit  # noqa: F401
import numpy as np
from paint import Air

AIR = Air(haze="#808080", near=0, far=1, least=0, most=0, lift="#000000", warm="#ffffff",
          pen=0.95, sun=(0, 0, 0), shade=(0, 0, 0), rich=1.0, under=0.30)


def air(layer, img):
    return img, np.zeros(layer.shape, np.float32)
