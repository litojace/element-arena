"""How the draft is painted over: a clear morning, no haze, the thin pen. No
clouds yet: they come with the final sky (sky_clouds.py)."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#d8eef0", near=0, far=1, least=0, most=0, lift="#0a0602", warm="#fff6e2",
          pen=0.80, sun=(0, 0, 0), shade=(0, 0, 0), rich=1.0, under=0.28)


def air(layer, img):
    rows = np.broadcast_to(layer.rows(), layer.shape)
    veil = np.where(layer.kind == GROUND, smooth(-190, -194, rows), 0).astype(np.float32)
    sky = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(-200, -440, rows))
    return mix(img, sky.astype(np.float32), veil), veil
