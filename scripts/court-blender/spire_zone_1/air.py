"""How the first zone is painted over: a golden afternoon, and the clouds round
the tower in the story's soft fog."""
import courtkit  # noqa: F401
import os

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P

AIR = Air(haze="#f3e3cc", near=0, far=1, least=0, most=0, lift="#080402", warm="#fff6e6",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#6a80c4", "#bcc0e0", "#fff3df"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = (6, 52, 98)
# Far off, behind the platform, the clouds sink into the blue (rows from, to, how
# much): the fight's title and its clock lie there and have to read.
FAR, HAZE = (40.0, -70.0, 0.74), "#6f92cb"
# What stands in the clouds goes out of sight before its foot: whole from so high
# up, gone at so low (px drawn up).
SUNK = -215, -335
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def depth(layer):
    """What shows between the clouds: the land, far down and blue."""
    hills = layer.cloudy(210, 3, 3)
    return mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, hills) * 0.8)


def sink(layer, img, clouded):
    """Rocks and piers thin out downward into what lies round them (`clouded`:
    the picture with its clouds), so that none ends in the air; and how much of
    each point is gone."""
    thing = (layer.kind == THING).astype(np.float32)
    gone = thing * smooth(SUNK[0], SUNK[1], layer.up())
    round_it = 1 - np.clip(layer.blur(thing, 3) * 4, 0, 1)
    behind = np.stack([layer.blur(clouded[..., i] * round_it, 34) for i in range(3)], -1)
    behind = behind / np.maximum(layer.blur(round_it, 34), 1e-3)[..., None]
    # The pen's line lies just outside of it.
    wide = 2 * round(3 * layer.scale) + 1
    return mix(img, behind, layer.blur(gone, 0.8)), cv2.dilate(gone, np.ones((wide, wide), np.uint8))


def air(layer, img):
    veil = np.zeros(layer.shape, np.float32)
    clouds = fog_brush.read(layer, layer.stem, None) if os.path.exists(fog_brush.path(layer.stem)) else None
    if clouds:
        img = mix(depth(layer), img, layer.alpha)
        clouded, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        img, sunk = sink(layer, img, clouded)
        img, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        layer.hidden = np.maximum(clouds.cover, smooth(0, 0.6, sunk))
        # Rocks stand nearer than that.
        far = FAR[2] * smooth(FAR[0], FAR[1], layer.rows()) * clouds.cover
        img, veil = mix(img, rgb(HAZE), far), far.astype(np.float32)
    return img, veil
