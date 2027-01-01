"""How the marsh is painted over: low golden light, and a mist on the lake
behind that thickens until water, trees and sky are one."""
import courtkit  # noqa: F401
import numpy as np
from kinds import FIRE, GROUND, WATER
from noise import mix, rgb, smooth
from paint import Air

AIR = Air(haze="#ead9a4", near=0, far=1, least=0, most=0, lift="#060600", warm="#fff4dc",
          pen=0.9, sun=(0.05, 0.05, 0.01), shade=(0.01, 0.015, 0.04), rich=1.0, under=0.30)
# The rows over which the mist thickens, and how thick it gets.
MIST = (-120.0, -310.0, 0.66)
SKYLINE = (-285.0, -430.0, 1.0)
SKY = "#f6e3b4"
GRAIN = 0.03
FIREFLY = "#ffdc78"


def air(layer, img):
    rows = layer.rows() + (layer.cloudy(190, 5, 3) - 0.5) * 46
    thick = lambda near, far, most: np.broadcast_to(most * smooth(near, far, rows), layer.shape)
    low = np.where(np.isin(layer.kind, (WATER, GROUND)), 1.0, 0.72)
    veil = thick(*MIST) * low
    img = mix(img, rgb(AIR.haze), veil)
    beyond = thick(*SKYLINE)
    return glows(layer, mix(img, rgb(SKY), beyond)), np.maximum(veil, beyond)


def glows(layer, img):
    """A small warm light round each firefly, soft to its edge."""
    spark = (layer.kind == FIRE).astype(np.float32)
    if not spark.any():
        return img
    halo = np.clip(layer.blur(spark, 4.2) * 11, 0, 0.66)[..., None]
    img = 1 - (1 - img) * (1 - halo * rgb(FIREFLY))
    return mix(img, rgb("#fff8d6"), np.clip(layer.blur(spark, 0.5) * 1.5, 0, 1))
