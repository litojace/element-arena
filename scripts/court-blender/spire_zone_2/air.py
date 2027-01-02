"""How the second zone is painted over: a clear morning by the sea."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#d6ece8", near=0, far=1, least=0, most=0, lift="#020608", warm="#fbfffa",
          pen=0.95, sun=(0.04, 0.04, 0.02), shade=(0.0, 0.02, 0.05), rich=1.0, under=0.28)
# Behind the platform the sea is a little deeper and calmer (rows from, to, how
# much): the fight's title and its clock lie there and have to read.
FAR, HAZE = (20.0, -120.0, 0.45), "#3a86a6"
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    if layer.meta["part"] != "around":
        return img, np.zeros(layer.shape, np.float32)
    far = (FAR[2] * smooth(FAR[0], FAR[1], layer.rows()) * np.ones(layer.shape)).astype(np.float32)
    return mix(img, rgb(HAZE), far), far
