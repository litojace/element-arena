"""The tide coming back in one long wave: a glassy wall, its water climbing,
with foam tumbling along its crest and boiling at its foot, in a loop with no
seam. The comic brings it from the horizon."""
import numpy as np

import trailkit  # noqa: F401
import world_noise as wn
from noise import mix, rgb, smooth
from standing import faces_of

from . import stage, water

F = np.float32
LASTS = 800  # ms the loop takes
CLIMBS, TUMBLES = 0.34, 0.20  # in a loop: how far the water climbs, and the foam comes down, in shares of its height
AWAY, FOOT, TOP = 9.0, -0.07, 0.70  # its face stands so far away, from this height to that
DEEP, BODY, THIN = "#1b8aa3", "#36b3bf", "#8fe3d2"


def wall(roll):
    """Points up its face and over its crest: `u` along it, `v` up it (past 1
    it goes over the back). `roll`: how far its crest has rolled on."""
    x = np.linspace(-6.4, 6.4, 2600, dtype=F)[None]
    v = np.concatenate([np.linspace(0, 1, 230), np.linspace(1, 1.35, 60)[1:]]).astype(F)[:, None]
    x, v = np.broadcast_arrays(x, v)
    level = np.zeros_like(x)
    crest = TOP + (wn.at(x, level, 2.4, 451, 3) - 0.5) * 0.34 + (wn.at(x, level + roll, 0.5, 452, 3) - 0.5) * 0.11
    foot = FOOT + (wn.at(x, level + roll, 0.30, 453, 3) - 0.5) * 0.12
    over = np.clip(v - 1, 0, None)
    up = np.minimum(v, 1)
    z = foot + (crest - foot) * np.sin(up * np.pi / 2) ** 0.9 - 1.6 * over ** 2 * 1.2
    y = AWAY - 0.55 * (1 - up) ** 2 + 1.1 * over + (wn.at(x, z, 0.8, 454, 3) - 0.5) * 0.10
    return x, y, z, v


def painted(x, v, climbed, tumbled):
    """Deep at its foot, the light coming through near its crest, long pulls
    of water up its face; foam on the crest, running down in tongues, and
    boiling at its foot. Returns the colour and how much foam."""
    w, down = v - climbed, v + tumbled
    pull = wn.at(x + 0.15 * np.sin(v * 3), w * 0.35, 0.16, 455, 4)
    broad = wn.at(x, w * 0.5, 0.9, 456, 3)
    col = mix(rgb(DEEP), rgb(BODY), smooth(0.10, 0.62, v + (broad - 0.5) * 0.4))
    col = mix(col, rgb(THIN), smooth(0.55, 0.98, v + (broad - 0.5) * 0.25) * 0.85)
    col = mix(col, rgb("#e2fbf2"), smooth(0.58, 0.72, pull) * 0.45)
    col = mix(col, rgb("#17788f"), smooth(0.44, 0.30, pull) * 0.40)
    lace = wn.at(x, down * 0.9, 0.11, 457, 4)
    tongue = 0.12 + 0.34 * smooth(0.50, 0.74, wn.at(x, v * 0, 0.55, 458, 3))
    high = np.sin(np.minimum(v, 1) * np.pi / 2) ** 0.9  # the part of its height
    top = smooth(-0.05, 0.05, high - (1 - tongue) + (lace - 0.5) * 0.42)
    low = smooth(0.05, -0.05, v - 0.08 - (wn.at(x, v * 0, 0.4, 459, 3) - 0.5) * 0.2 + (lace - 0.5) * 0.34)
    return col, np.maximum(top, low)


def layer(share):
    """Its points, colour and foam once `share` of a loop has run."""
    x, y, z, v = wall(share * 0.28)
    col, foam = painted(x, v, share * CLIMBS, share * TUMBLES)
    froth = wn.at(x, (z + share * TUMBLES * 0.7) * 1.2, 0.075, 460, 3)
    y = y - foam * (0.03 + 0.06 * froth)
    z = z + foam * (froth - 0.45) * 0.09
    return x, y, z, mix(col, rgb("#fbfffa"), foam)


def build(ms):
    """As one run of it fades, the run a loop behind takes over (swell.py)."""
    share = ms / LASTS
    x, y, z, col = (a + (b - a) * share for a, b in zip(layer(share), layer(share - 1)))
    cx, cy = stage.PANEL.spot(1800, 0)
    water.stand("tide", np.stack([x + cx, y + cy, z], -1).reshape(-1, 3), faces_of(x.shape), np.clip(col, 0, 1).reshape(-1, 3), rough=0.35, through=0.12)
