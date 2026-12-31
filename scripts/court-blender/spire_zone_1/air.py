"""How the first zone is painted over: a golden afternoon, and the clouds round
the tower in the story's soft fog."""
import courtkit  # noqa: F401
import os

import fog_brush
import numpy as np
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#f3e3cc", near=0, far=1, least=0, most=0, lift="#080402", warm="#fff6e6",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#b7b7d4", "#f0e8e8", "#fffbf2"))
# The rows over which the clouds far off melt into the sky, and how much.
FAR = (-130.0, -470.0, 0.55)
SKY = "#e9dfdc"
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    veil = np.zeros(layer.shape, np.float32)
    clouds = fog_brush.read(layer, layer.stem, None) if os.path.exists(fog_brush.path(layer.stem)) else None
    if clouds:
        img = mix(rgb(P.DEEP), img, layer.alpha)
        img, _ = clouds.over(AIR, img, 1 - clouds.cover)
        layer.hidden = clouds.cover
    far = np.broadcast_to(FAR[2] * smooth(FAR[0], FAR[1], layer.rows()), layer.shape) * (layer.rows() < 0)
    return mix(img, rgb(SKY), far), np.maximum(veil, far)
