"""One small wave, at three moments: it swells, it curls over, it lies spent.
A sheet of water bent along a cut (from its foot toward us, up its face, over
the lip and down its back), tapering to both sides."""
import math

import numpy as np
from scipy.interpolate import PchipInterpolator

import trailkit  # noqa: F401
import kit
import world_noise as wn
from kinds import WATER
from noise import mix, rgb, smooth, to_linear
from standing import faces_of

from shallows_light import daylight

from .views import PANEL

F = np.float32
AWAY, HALF, HIGH = 12.0, 0.98, 0.60
# It runs in from the right, across and toward us, so that its curl shows; its
# crest goes off from near us to far.
TURN = math.radians(34)
AHEAD, ALONG = (-math.cos(TURN), -math.sin(TURN)), (-math.sin(TURN), math.cos(TURN))
# Its own part of the picture: x, y, width, height in the frame's units.
BOX = (1500, 470, 600, 220)
DEEP, BODY, THIN, GLOW, WHITE = "#1c86a4", "#33a8b3", "#6fd6c6", "#c8f4e2", "#fbfffa"

# The cut: (toward the sea, up), from the foot before it to the one behind,
# and which of its points is the lip's edge.
CUTS = {
    "swell": (((-0.60, 0), (-0.34, 0.12), (-0.16, 0.42), (-0.03, 0.72), (0.14, 0.84), (0.36, 0.72), (0.70, 0.30), (1.1, 0)), 3.6),
    "curl": (((-0.62, 0), (-0.34, 0.06), (-0.17, 0.26), (-0.14, 0.56), (-0.24, 0.80), (-0.40, 0.86), (-0.55, 0.72), (-0.60, 0.60), (-0.54, 0.82), (-0.34, 1.0), (-0.04, 0.98), (0.34, 0.62), (0.70, 0.24), (1.1, 0)), 7.0),
    "spent": (((-0.95, 0), (-0.80, 0.06), (-0.50, 0.10), (-0.20, 0.13), (0.10, 0.15), (0.45, 0.10), (0.80, 0.05), (1.1, 0)), 3.0),
}


def bent(moment, v):
    points, lip = CUTS[moment]
    points, at = np.array(points, float), np.arange(len(points))
    return PchipInterpolator(at, points[:, 0])(v * at[-1]), PchipInterpolator(at, points[:, 1])(v * at[-1]), lip / at[-1]


def white_of(moment, s, v, lip, wide):
    lace = wn.at(s, v * 1.9, 0.13, 701, 3) - 0.5
    fine = wn.at(s, v * 1.9, 0.05, 702, 2) - 0.5
    ragged = lace * 1.2 + fine * 0.5
    foot = smooth(0.25, -0.15, (v - 0.07) / 0.07 + ragged * 1.8)
    heel = smooth(0.25, -0.15, (0.92 - v) / 0.07 + ragged * 1.8) * 0.8
    if moment == "spent":
        return np.maximum(np.maximum(foot, heel), smooth(0.12, 0.02, np.abs(ragged) - 0.03) * 0.95)
    reach = 0.05 if moment == "swell" else 0.085
    crest = smooth(1.0, 0.0, (np.abs(v - lip - (0.0 if moment == "swell" else 0.045)) - reach * smooth(0, 0.6, wide)) / 0.05 + 0.5 + ragged * 1.5)
    return np.maximum.reduce([crest * (0.75 if moment == "swell" else 1.0), foot * 0.9, heel])


def build(moment):
    s, v = np.linspace(-HALF, HALF, 700, dtype=F), np.linspace(0, 1, 460, dtype=F)
    wide = np.clip(1 - np.abs((s + 0.12) / (HALF + 0.12 * np.sign(s + 0.12))) ** 2.3, 0, 1) ** 1.05  # highest a little nearer us
    out, up, lip = bent(moment, v)
    uneven = 1 + 0.16 * (wn.at(s, s * 0, 0.55, 703, 2) - 0.5)
    S, V = np.broadcast_arrays(s[:, None], v[None])
    W = np.broadcast_to(wide[:, None], S.shape)
    broad = wn.at(S, V, 0.6, 704, 3) - 0.5
    pull = wn.at(S + 0.3 * V, V * 0.5, 0.09, 705, 3)
    white = white_of(moment, S, V, lip, W)
    col = mix(rgb(DEEP), rgb(BODY), smooth(0.05, 0.9 * lip, V + broad * 0.15))
    col = mix(col, rgb(THIN), smooth(0.45 * lip, lip, V + broad * 0.10) * smooth(1.0, lip, V) * 0.9)
    col = mix(col, rgb(GLOW), smooth(0.70 * lip, 0.95 * lip, V) * smooth(1.35 * lip, lip, V) * 0.5)
    col = mix(col, rgb("#e6fbf3"), smooth(0.60, 0.74, pull) * 0.5)
    col = mix(col, rgb("#16748f"), smooth(0.40, 0.26, pull) * 0.35)
    col = mix(col, rgb(WHITE), white)
    scale = (HIGH * wide * uneven)[:, None]
    x0, y0 = PANEL.spot(BOX[0] + BOX[2] / 2, AWAY)
    bump = white * (0.006 + 0.045 * np.abs(wn.at(S, V * 2.2, 0.16, 706, 2) * 2 - 1)) * W
    back = (out[None] * (0.3 + 0.7 * W) + 0.05) * HIGH + 0.16 * S ** 2 - bump  # its ends trail behind
    x, y = x0 + S * ALONG[0] - back * AHEAD[0], y0 + S * ALONG[1] - back * AHEAD[1]
    z = up[None] * scale + bump * 0.6
    tint = np.concatenate([to_linear(np.clip(col, 0, 1)), np.ones((*S.shape, 1), F)], -1).reshape(-1, 4)
    points = np.stack([x, y, z], -1).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(f"wave-{moment}", points, faces_of(S.shape), kit.tinted("small wave", rough=0.4, through=0.12), tint), (0, 0, 0), index=WATER)


def drawn(moment, camera):
    build(moment)
    daylight()
    return camera
