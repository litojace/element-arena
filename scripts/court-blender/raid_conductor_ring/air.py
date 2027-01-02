"""How the concert hall's roof is painted over: night, and two weathers that meet
over the hall. On the left (Crackle's) slate rain clouds with curtains of rain; on
the right (Fizz's) it has cleared: moonlit banks, and the town's gold lights far
below between them. The floor gets neither: nothing soft and no color of the sky
lies on it."""
import courtkit  # noqa: F401
import os
from dataclasses import replace

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P
from . import plan

AIR = Air(haze="#b9c0d6", near=0, far=1, least=0, most=0, lift="#060a10", warm="#fff2e0",
          pen=0.72, sun=(0.026, 0.024, 0.014), shade=(0.004, 0.012, 0.030), rich=1.02, under=0.30,
          sea=("#303c7a", "#4c5a9c", "#8794cf"))
STORM = replace(AIR, sea=("#27314c", "#414f6e", "#71809e"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 5, 50, 96
GRAIN = 0.020
# Plates, stands and stone are built: the brush holds still.
WANDER = 0
# Rain over the clouds: its color, how much at most, how far it leans (px per px down).
RAIN = "#a9b7cf", 0.24, -0.22
# What the rain washed off the copper gutter, down the hall's stone: color, how much.
RUNS = "#6f9f8c", 0.42


def clearing(layer):
    """0 in the rain, 1 where it has cleared; the two meet in a loose slant."""
    at = layer.cols() + 0.25 * layer.rows() + 420 * (layer.cloudy(380, 3, 7) - 0.5)
    return smooth(560, 1260, at).astype(np.float32)


def deep(layer, clear):
    """What shows between the clouds: the city's air far below."""
    low = mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)
    low = mix(low, rgb(P.DEEP_CLEAR), 0.7 * clear)
    lamps, glow = town(layer)
    return mix(low, rgb(P.TOWN), np.maximum(lamps, glow) * clear)


def town(layer):
    """The town's lights, far below: small warm points, thick in a few quarters."""
    step = 9.0
    cols, rows = (np.broadcast_to(v, layer.shape) for v in (layer.cols(), layer.rows()))
    i, j = np.floor(cols / step), np.floor(rows / (step * 0.7))
    roll = lambda k: np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]
    off = np.hypot(cols - (i + 0.25 + 0.5 * roll(1)) * step, (rows - (j + 0.3 + 0.4 * roll(2)) * step * 0.7) / 0.8)
    quarters = smooth(0.50, 0.68, layer.cloudy(240, 3, 9))
    there = (roll(3) < 0.10 + 0.55 * quarters) * (0.45 + 0.55 * roll(4))
    return (there * smooth(2.0, 0.7, off)).astype(np.float32), (0.20 * quarters).astype(np.float32)


def in_the_open(layer, clouds):
    """1 on what stands up over the back ledge. The clouds are rendered half as
    fine and bleed over thin things; here none is in front, so they close up
    behind the mast and the pipes instead."""
    high = layer.rows() < -plan.LEDGE["back"] - plan.LEDGE["up"] - 2
    wide = 2 * round(14 * layer.scale) + 1
    closed = cv2.dilate(clouds.cover, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (wide, wide)))
    clouds.cover = np.where(high, closed, clouds.cover).astype(np.float32)
    return (high & (layer.kind == THING)).astype(np.float32)


def rain(layer, clear):
    """Soft streaks in broad curtains over the rain clouds, never over the hall."""
    cols, rows = layer.cols(), layer.rows()
    lean = cols - RAIN[2] * rows
    curtains = 0.5 + 0.25 * np.sin(lean / 37 + 2 * np.sin(lean / 113)) + 0.25 * np.sin(lean / 83 + 1.3)
    streaks = smooth(0.15, 0.95, 0.5 + 0.3 * np.sin(lean / 4.1 + 3 * np.sin(lean / 29)) + 0.2 * np.sin(lean / 2.6 + 1.7 * np.sin(rows / 90)))
    curtains = curtains * (0.45 + 0.55 * streaks)
    off = smooth(0, 190, -plan.LEDGE["side"] - 30 - cols)
    return (RAIN[1] * curtains * off * (1 - clear)).astype(np.float32)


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
        open_ = 1 - clouds.cover
        seen = mix(clouds.over(STORM, img, open_, TONES)[0], clouds.over(AIR, img, open_, TONES)[0], clear)
        img = mix(seen, img, stands)
        layer.hidden = under = smooth(0.05, 0.6, clouds.cover) * (1 - stands)
    # Far off the clouds sink into the sky of their own side.
    sky = np.maximum(layer.kind != THING, under)
    img = mix(img, mix(rgb(P.SKY_RAIN), rgb(P.SKY_CLEAR), clear), 0.55 * smooth(-60, -330, layer.rows()) * sky)
    return mix(img, rgb(RAIN[0]), rain(layer, clear) * sky), veil
