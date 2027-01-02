"""How the first zone is painted over: a golden afternoon, and the clouds round
the tower in the story's soft fog."""
import courtkit  # noqa: F401
import os
from copy import copy
from dataclasses import replace

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from .platform import DEEP, DEEP_LOW

AIR = Air(haze="#f3e3cc", near=0, far=1, least=0, most=0, lift="#080402", warm="#fff6e6",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#6a80c4", "#bcc0e0", "#fff3df"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = (6, 52, 98)
# The sea's shade is as blue as the sky. A cloud that hides a foot has to be seen
# as a cloud, so it is pale on its shaded side too, over the stretch where the
# stone goes out of sight (px drawn up), and some way round it.
BANK = replace(AIR, sea=("#c6cfee", "#ebebf6", "#fff8ea"))
# A leg thinner than `THIN` gets `WIDE` more on each side, or the cloud at its foot
# would be a wisp. `EVEN`: how far a cloud in a thing's own shadow comes up to
# those in the sun (1: all the way).
HIDES, ROUND, THIN, WIDE, EVEN = (-222, -246, -262, -345), 20, 40, 12, 0.8
# Far off, behind the platform, the clouds sink into the blue (rows from, to, how
# much): the fight's title and its clock lie there and have to read.
FAR, HAZE = (40.0, -70.0, 0.74), "#6f92cb"
# What stands in the clouds goes out of sight before its foot: whole from so high
# up, gone at so low (px drawn up).
SUNK = -262, -345
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def depth(layer):
    """What shows between the clouds: the land, far down and blue."""
    hills = layer.cloudy(210, 3, 3)
    return mix(rgb(DEEP), rgb(DEEP_LOW), smooth(0.35, 0.75, hills) * 0.8)


def widened(layer, shape, px):
    """A shape grown by so many px on every side."""
    side = 2 * round(px * layer.scale) + 1
    return cv2.dilate(shape.astype(np.float32), np.ones((side, side), np.uint8))


def sink(layer, img, clouded):
    """Rocks and piers thin out downward into what lies round them (`clouded`:
    the picture with its clouds), so that none ends in the air; and how much of
    each point is gone."""
    thing = (layer.kind == THING).astype(np.float32)
    gone = thing * smooth(SUNK[0], SUNK[1], layer.up())
    round_it = 1 - np.clip(layer.blur(thing, 3) * 4, 0, 1)
    behind = np.stack([layer.blur(clouded[..., i] * round_it, 34) for i in range(3)], -1)
    behind = behind / np.maximum(layer.blur(round_it, 34), 1e-3)[..., None]
    # A thing's edge is half something else, and the pen's line lies outside that.
    return mix(img, behind, layer.blur(widened(layer, gone, 1.5), 0.8)), widened(layer, gone, 3)


def evened(layer, clouds):
    """The clouds again, those in the dark halfway up to the rest: the platform's
    shadow lies on some, and there too a bank needs its lit tops. And each
    point's own light against that round it: the clouds' form."""
    flat = copy(clouds)
    near = layer.blur(clouds.lum * clouds.cover, 46) / np.maximum(layer.blur(clouds.cover, 46), 0.05)
    near = np.maximum(near, 0.02)
    flat.lum = clouds.lum / near ** EVEN
    return flat, clouds.lum / near


def bank(layer, form):
    """How much of each point lies where a cloud hides a foot. It ends where
    the cloud's own shape (`form`) does, not in an oval round the stone."""
    up, (a, b, c, d) = layer.up(), HIDES
    thing = (layer.kind == THING).astype(np.float32)
    foot = thing * smooth(a, b, up) * smooth(d, c, up)
    across = np.ones((1, round(THIN * layer.scale)), np.uint8)
    thin = foot * (1 - cv2.morphologyEx(thing, cv2.MORPH_OPEN, across))
    near = np.clip(layer.blur(np.maximum(foot, widened(layer, thin, WIDE)), ROUND) * 2.6, 0, 1.3)
    return np.clip(near, 0, 1) * smooth(0.10, 0.90, near + np.clip(form, 0.5, 1.5) - 1)


def air(layer, img):
    veil = np.zeros(layer.shape, np.float32)
    clouds = fog_brush.read(layer, layer.stem, None) if os.path.exists(fog_brush.path(layer.stem)) else None
    if clouds:
        img = mix(depth(layer), img, layer.alpha)
        clouded, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        img, sunk = sink(layer, img, clouded)
        sea, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        even, form = evened(layer, clouds)
        pale, _ = even.over(BANK, img, 1 - clouds.cover, TONES)
        img = mix(sea, pale, bank(layer, form))
        # A line shows through thin cloud more than what it is drawn round.
        layer.hidden = np.maximum(smooth(0.05, 0.6, clouds.cover), smooth(0, 0.6, sunk))
        # Rocks stand nearer than that.
        far = FAR[2] * smooth(FAR[0], FAR[1], layer.rows()) * clouds.cover
        img, veil = mix(img, rgb(HAZE), far), far.astype(np.float32)
    return img, veil
