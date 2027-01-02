"""How the concert hall's roof is painted over: night, and two weathers that meet
over the hall. On the left (Crackle's) slate rain clouds with curtains of rain; on
the right (Fizz's) it has cleared and the banks lie in moonlight. The floor gets neither:
nothing soft and no color of the sky lies on it."""
import courtkit  # noqa: F401
import os
from dataclasses import replace

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air
from spire.cloudsea import evened

from . import palette as P
from . import plan

AIR = Air(haze="#b9c0d6", near=0, far=1, least=0, most=0, lift="#060a10", warm="#fff2e0",
          pen=0.72, sun=(0.026, 0.024, 0.014), shade=(0.004, 0.012, 0.030), rich=1.02, under=0.30,
          sea=("#303c7a", "#4c5a9c", "#8794cf"))
STORM = replace(AIR, sea=("#27314c", "#414f6e", "#71809e"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 6, 56, 98
GRAIN = 0.020
# Plates, stands and stone are built: the brush holds still.
WANDER = 0
# Rain over the clouds: its color, how much at most, how far it leans (px per px down).
RAIN = "#b4c0d6", 0.50, -0.22
# What the windows lend the cloud before them: color, how much at most.
WINDOW, WINDOW_GLOW = "#c99a78", 0.48
# What the rain washed off the copper gutter, down the hall's stone: color, how much.
RUNS = "#6f9f8c", 0.42


def clearing(layer):
    """0 in the rain, 1 where it has cleared; the two meet in a loose slant."""
    at = layer.cols() + 0.25 * layer.rows() + 420 * (layer.cloudy(380, 3, 7) - 0.5)
    return smooth(560, 1260, at).astype(np.float32)


def deep(layer, clear):
    """What shows between the clouds: the night far below."""
    low = mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)
    return mix(low, rgb(P.DEEP_CLEAR), 0.7 * clear)


def shadowed(layer):
    """1 on the clouds in the hall's own shadow: at its foot, and all along the
    side the moon is not on."""
    cols, rows = layer.cols(), layer.rows()
    foot = smooth(1010, 1110, rows) * smooth(-420, -240, cols) * smooth(2020, 1840, cols)
    beside = smooth(-860, -560, cols) * smooth(-180, -260, cols) * smooth(-360, -160, rows)
    return np.maximum(foot, beside)


def window_light(layer, img):
    """The hall's lit windows on the cloud in front of them."""
    warm = np.clip((img[..., 0] - img[..., 2] - 0.25) * 4, 0, 1) * (layer.rows() > 1000) * (layer.kind == THING)
    return np.clip(layer.blur(warm.astype(np.float32), 52) * 1.5, 0, 1)


def in_the_open(layer, clouds):
    """1 on what stands up over the back ledge. The clouds are rendered half as
    fine and bleed over thin things; here none is in front, so they close up
    behind the mast and the pipes instead."""
    high = layer.rows() < -plan.LEDGE["back"] - plan.LEDGE["up"] - 2
    wide = 2 * round(14 * layer.scale) + 1
    closed = cv2.dilate(clouds.cover, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (wide, wide)))
    clouds.cover = np.where(high, closed, clouds.cover).astype(np.float32)
    return (high & (layer.kind == THING)).astype(np.float32)


def streaks(layer, apart, long, wide, seed):
    """Thin slanting drops, each with its own place and length, gone at both ends."""
    rows = layer.rows()
    at = (layer.cols() - RAIN[2] * rows) / apart
    lane = np.floor(at)
    own = lambda n, k=0: np.modf(np.abs(np.sin(lane * 127.1 + k * 311.7 + (seed + n) * 74.7) * 43758.5453))[0]
    down = rows / long + 7 * own(1)
    drop = np.floor(down)
    length = 0.35 + 0.55 * own(2, drop)
    along = (down - drop) / length
    off = (at - lane - 0.2 - 0.6 * own(3, drop)) * apart
    body = np.maximum(np.sin(np.pi * np.minimum(along, 1)), 0) ** 1.5
    return (body * np.exp(-(off / wide) ** 2) * (own(4, drop) < 0.7) * (0.5 + 0.5 * own(5, drop))).astype(np.float32)


def rain(layer, clear):
    """Rain in two depths over the rain clouds, thinning out toward the hall and
    the clearing; never over the hall."""
    fall = np.maximum(RAIN[1] * streaks(layer, 30, 210, 1.9, 1), RAIN[1] * 0.55 * streaks(layer, 15, 110, 1.4, 2))
    heavy = 0.45 + 0.55 * smooth(0.35, 0.65, layer.cloudy(420, 3, 9))
    off = smooth(0, 190, -plan.LEDGE["side"] - 20 - layer.cols())
    return (fall * heavy * off * (1 - clear)).astype(np.float32)


def runs(layer):
    """Green runs down the stone under the gutter, each from the same foot up."""
    cols, down = layer.cols(), layer.rows() - 914
    where = smooth(0.1, 0.9, 0.5 + 0.3 * np.sin(cols / 7.3 + 2 * np.sin(cols / 61)) + 0.3 * np.sin(cols / 19 + 1.1))
    far = 26 + 60 * (0.5 + 0.5 * np.sin(cols / 23 + np.sin(cols / 9)))
    return (RUNS[1] * where * smooth(0, 4, down) * smooth(1, 0.1, down / far) * (layer.kind == THING)).astype(np.float32)


def air(layer, img):
    clear = clearing(layer)
    img = mix(img, rgb(RUNS[0]), runs(layer))
    veil = (0.75 * smooth(-200, -430, layer.up())).astype(np.float32)
    img = mix(img, deep(layer, clear), np.maximum(veil, 1 - layer.alpha))
    under = 0.0
    if os.path.exists(fog_brush.path(layer.stem)):
        clouds = fog_brush.read(layer, layer.stem, None)
        stands = in_the_open(layer, clouds)
        glow = window_light(layer, img)
        open_ = 1 - clouds.cover
        weathers = lambda fog: mix(fog.over(STORM, img, open_, TONES)[0], fog.over(AIR, img, open_, TONES)[0], clear)
        # In the hall's shadow the tops need light too.
        seen = mix(weathers(clouds), weathers(evened(layer, clouds)[0]), 0.8 * shadowed(layer))
        seen = mix(seen, rgb(WINDOW), WINDOW_GLOW * glow * clouds.cover)
        img = mix(seen, img, stands)
        layer.hidden = under = smooth(0.05, 0.6, clouds.cover) * (1 - stands)
    # Far off the clouds sink into the sky of their own side.
    sky = np.maximum(layer.kind != THING, under)
    img = mix(img, mix(rgb(P.SKY_RAIN), rgb(P.SKY_CLEAR), clear), 0.55 * smooth(-60, -330, layer.rows()) * sky)
    return mix(img, rgb(RAIN[0]), rain(layer, clear) * sky), veil
