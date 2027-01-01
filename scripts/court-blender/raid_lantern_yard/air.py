"""How the yard is painted over: the last light of a clear evening, a thin pen."""
import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#a58fbf", near=0, far=1, least=0, most=0, lift="#0c0816", warm="#ffeade",
          pen=0.74, sun=(0.045, 0.025, 0.02), shade=(0.015, 0.012, 0.045), rich=1.05, under=0.30)
GRAIN = 0.022
# Walls, laths and tiles: the brush draws them straight.
WANDER = 0
# The rows over which the garden behind the house fades into the evening.
FADE = -170.0, -300.0


def air(layer, img):
    rows = np.broadcast_to(layer.rows(), layer.shape)
    sky = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(-200, -440, rows)).astype(np.float32)
    veil = np.where(layer.kind == GROUND, smooth(*FADE, rows), 0).astype(np.float32)
    return mix(img, sky, veil), veil
