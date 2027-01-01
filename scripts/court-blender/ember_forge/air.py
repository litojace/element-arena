"""How the kitchen is painted over: clean sunny air, a thin warm pen."""
import courtkit  # noqa: F401
import numpy as np
from paint import Air

AIR = Air(haze="#fbeedd", near=0, far=1, least=0, most=0, lift="#060302", warm="#fffaf0",
          pen=0.9, sun=(0.03, 0.025, 0.01), shade=(0.02, 0.01, 0.03), rich=1.08, under=0.30)
# Counters, tiles and shelves are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return img, np.zeros(layer.shape, np.float32)
