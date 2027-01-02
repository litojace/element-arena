"""How the kingdom is painted over: a clear morning by the sea, the thin pen,
and the day's clouds of fog."""
from dataclasses import replace

import courtkit  # noqa: F401
import fog_brush
import numpy as np
from kinds import GROUND, SOFT
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P
from . import plan

AIR = Air(haze="#dcf0ee", near=0, far=1, least=0, most=0, lift="#0a0602", warm="#fff8e6",
          pen=0.72, sun=(0.05, 0.045, 0.01), shade=(0.02, 0.02, 0.045), rich=1.0, under=0.34)
CLOUDED = replace(AIR, sea=("#b7b7d4", "#f0e8e8", "#fffbf2"))
GRAIN = 0.03
# How much of the far wave the morning takes.
FAR = 0.10
# It stands against the light: the sun comes through it to us.
THROUGH = 1.42


def air(layer, img):
    img = np.where((layer.kind == SOFT)[..., None], np.clip(img * THROUGH, 0, 1), img)
    rows = np.broadcast_to(layer.rows(), layer.shape)
    sky = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(plan.HORIZON, -440, rows)).astype(np.float32)
    if layer.meta["part"] == "around":
        sky = fog_brush.read(layer, layer.meta["clouds"], None).over(CLOUDED, sky, np.ones(layer.shape, np.float32))[0]
    veil = np.where(layer.kind == GROUND, smooth(plan.HORIZON + 2, plan.HORIZON - 2, rows), 0)
    veil = np.where(layer.kind == SOFT, FAR, veil).astype(np.float32)
    behind = np.where((layer.kind == SOFT)[..., None], rgb(P.SKY_LOW), sky)
    return mix(img, behind.astype(np.float32), veil), veil
