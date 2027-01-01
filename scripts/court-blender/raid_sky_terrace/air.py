"""How the campsite is painted over: late golden light, a thin pen, the clouds
round the rim in the story's soft fog and a warm haze over the crater."""
import courtkit  # noqa: F401
import os

import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P
from . import plan

AIR = Air(haze="#cdb9d6", near=0, far=1, least=0, most=0, lift="#0a0712", warm="#fff0e0",
          pen=0.72, sun=(0.045, 0.03, 0.015), shade=(0.02, 0.012, 0.04), rich=1.02, under=0.30,
          sea=("#a5819c", "#e6bfae", "#fff0da"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 8, 52, 97
GRAIN = 0.020
# Logs, poles and canvas are built: the brush holds still.
WANDER = 0
# The crater's breath: its color, and how much of it at most.
BREATH = "#f0905a", 0.34


def deep(layer):
    """What shows between the clouds: the evening far below."""
    return mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)


def over_lake(layer):
    """1 over the crater: no cloud floats in its heat."""
    c = plan.CRATER
    far = np.hypot((layer.cols() - c["x"]) / (c["wide"] * 1.1), (layer.rows() - c["y"] - c["up"] * -1) / (c["deep"] * 1.2))
    return smooth(1.0, 0.86, far).astype(np.float32) * (layer.rows() < -150)


def breath(layer):
    """Warm haze that hangs over the lake and thins out before the camp."""
    c, rows, cols = plan.CRATER, layer.rows(), layer.cols()
    over = smooth(-190, -400, rows) * smooth(c["wide"] * 1.25, c["wide"] * 0.5, np.abs(cols - c["x"]))
    return BREATH[1] * over * (0.6 + 0.8 * smooth(0.3, 0.7, layer.cloudy(260, 3, 5)))


def air(layer, img):
    low = smooth(-150, -400, layer.up())
    veil = (0.75 * low * (layer.rows() > -150)).astype(np.float32)
    img = mix(img, deep(layer), np.maximum(veil, 1 - layer.alpha))
    if os.path.exists(fog_brush.path(layer.stem)):
        clouds = fog_brush.read(layer, layer.stem, None)
        painted, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        clear = over_lake(layer)
        img = mix(painted, img, clear)
        layer.hidden = smooth(0.05, 0.6, clouds.cover) * (1 - clear)
    # Far off the clouds sink into the evening sky.
    far = 0.55 * smooth(-60, -330, layer.rows()) * (layer.kind != THING)
    img = mix(img, rgb(P.SKY_LOW), far)
    return mix(img, rgb(BREATH[0]), breath(layer)), veil
