"""The tide coming back in one long wave (shallows-surge): a glassy wall with
foam along its crest and at its foot. The comic brings it from the horizon."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import WATER
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from shallows_light import daylight
from standing import faces_of

from .views import PANEL

F = np.float32
AWAY, FOOT, TOP = 9.0, -0.07, 0.70  # its face stands so far away, from this height to that
DEEP, BODY, THIN = "#1b8aa3", "#36b3bf", "#8fe3d2"


def wall():
    """Points up its face and over its crest: `u` along it, `v` up it (past 1
    it goes over the back)."""
    x = np.linspace(-6.4, 6.4, 2600, dtype=F)[None]
    v = np.concatenate([np.linspace(0, 1, 230), np.linspace(1, 1.35, 60)[1:]]).astype(F)[:, None]
    x, v = np.broadcast_arrays(x, v)
    level = np.zeros_like(x)
    crest = TOP + (wn.at(x, level, 2.4, 451, 3) - 0.5) * 0.34 + (wn.at(x, level, 0.5, 452, 3) - 0.5) * 0.08
    foot = FOOT + (wn.at(x, level, 0.30, 453, 3) - 0.5) * 0.12
    over = np.clip(v - 1, 0, None)
    up = np.minimum(v, 1)
    z = foot + (crest - foot) * np.sin(up * np.pi / 2) ** 0.9 - 1.6 * over ** 2 * 1.2
    y = AWAY - 0.55 * (1 - up) ** 2 + 1.1 * over + (wn.at(x, z, 0.8, 454, 3) - 0.5) * 0.10
    return x, y, z, v


def painted(x, v):
    """Deep at its foot, the light coming through near its crest, long pulls
    of water up its face; foam on the crest, running down in tongues, and
    boiling at its foot. Returns the colour and how much foam."""
    pull = wn.at(x + 0.15 * np.sin(v * 3), v * 0.35, 0.16, 455, 4)
    broad = wn.at(x, v * 0.5, 0.9, 456, 3)
    col = mix(rgb(DEEP), rgb(BODY), smooth(0.10, 0.62, v + (broad - 0.5) * 0.4))
    col = mix(col, rgb(THIN), smooth(0.55, 0.98, v + (broad - 0.5) * 0.25) * 0.85)
    col = mix(col, rgb("#e2fbf2"), smooth(0.58, 0.72, pull) * 0.45)
    col = mix(col, rgb("#17788f"), smooth(0.44, 0.30, pull) * 0.40)
    lace = wn.at(x, v * 0.9, 0.11, 457, 4)
    tongue = 0.12 + 0.34 * smooth(0.50, 0.74, wn.at(x, v * 0, 0.55, 458, 3))
    high = np.sin(np.minimum(v, 1) * np.pi / 2) ** 0.9  # the part of its height
    top = smooth(-0.05, 0.05, high - (1 - tongue) + (lace - 0.5) * 0.42)
    low = smooth(0.05, -0.05, v - 0.08 - (wn.at(x, v * 0, 0.4, 459, 3) - 0.5) * 0.2 + (lace - 0.5) * 0.34)
    return col, np.maximum(top, low)


def build(camera, look_only=False):
    x, y, z, v = wall()
    col, foam = painted(x, v)
    froth = wn.at(x, z * 1.2, 0.075, 460, 3)
    y = y - foam * (0.03 + 0.06 * froth)
    z = z + foam * (froth - 0.45) * 0.06
    col = mix(col, rgb("#fbfffa"), foam)
    cx, cy = PANEL.spot(1800, 0)
    points = np.stack([x + cx, y + cy, z], -1).reshape(-1, 3)
    me = kit.raw_mesh("surge", points, faces_of(x.shape), kit.tinted("surge", rough=0.35, through=0.12), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=WATER)
    daylight()
    return camera
