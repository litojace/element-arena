"""How the bed is painted over: a clear evening, a thin pen, and the clouds round
it in the story's soft fog."""
import courtkit  # noqa: F401
import os

import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#c9b6dc", near=0, far=1, least=0, most=0, lift="#0a0712", warm="#fff0e6",
          pen=0.72, sun=(0.045, 0.03, 0.02), shade=(0.02, 0.012, 0.045), rich=1.04, under=0.30,
          sea=("#8d8cc8", "#d9c6de", "#fff3e6"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 8, 52, 97
GRAIN = 0.022
# Wood and seams are straight: the brush holds still.
WANDER = 0
# Far off, behind the headboard, the clouds sink into the evening (rows from, to, how much).
FAR = 40.0, -230.0, 0.62
# What stands in the clouds goes out of sight before its foot (drawn px up).
SUNK = -128, -196


def depth(layer):
    """What shows between the clouds: the evening far below."""
    return mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)


def air(layer, img):
    veil = np.zeros(layer.shape, np.float32)
    if not os.path.exists(fog_brush.path(layer.stem)):
        return img, veil
    clouds = fog_brush.read(layer, layer.stem, None)
    low = smooth(-150, -210, layer.up()) * (layer.kind != THING)
    img = mix(img, depth(layer), np.maximum(low, 1 - layer.alpha))
    img, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
    layer.hidden = smooth(0.05, 0.6, clouds.cover)
    far = FAR[2] * smooth(FAR[0], FAR[1], layer.rows()) * np.maximum(clouds.cover, 1 - layer.alpha)
    sky = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(-120, -400, np.broadcast_to(layer.rows(), layer.shape)))
    return mix(img, sky, far), far.astype(np.float32)
