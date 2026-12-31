"""The sea of cloud behind the rail (comic-blender/fog_sea.py: soft clouds of
fog), one strip that drifts past for ever: its end has melted into its start."""
import json
import os
from dataclasses import replace

import comickit  # noqa: F401
import numpy as np
import paint as trail
from heights_hours import SUNRISE
from measure import DeckCamera
from noise import smooth
from panel_camera import HORIZON_ROW, WIDE
from pictures import SCALE

F = np.float32
LONG, MELT = 3600, 700              # the loop, and how much more is seen to melt it: comic units
ROWS = 404, 820                     # from over the tallest cloud to behind the deck
HIGH = 5.0                          # the eye over the clouds (cloud_floor.EYE)
WINDOW = WIDE / 2 - (LONG + MELT) / 2, WIDE / 2 + (LONG + MELT) / 2, *ROWS
LOW_SUN = (-0.74, -0.42, -0.30)     # lower than on deck: the tops are lit, the hollows lie in shade
AIR = replace(SUNRISE.far, sea=("#a18bcb", "#eec4d2", "#fff0d0"), most=0.38, near=110.0)
CAMERA = DeckCamera(eye=HIGH)


def lay(seed=700, calm=0.42):
    import fog_sea
    # Asked for by a wider lens, the fog reaches the strip's both ends.
    wide = replace(CAMERA, focal=CAMERA.focal * WIDE / (LONG + MELT) / 1.04)
    fog_sea.lay(wide, seed=seed, calm=calm)
    replace(SUNRISE, sun=(LOW_SUN, *SUNRISE.sun[1:])).light()


class Strip(trail.Layer):
    """The fog's render, which has no things in it for a pen to follow."""

    def __init__(self, work, light):
        with open(os.path.join(work, "deck-sea-meta.json")) as f:
            self.meta = json.load(f)
        self.scale, self.shape = self.meta["scale"], light.shape[:2]


def painted(work):
    import fog_brush
    light = np.load(fog_brush.path(os.path.join(work, "deck-sea")))
    strip = Strip(work, light)
    colour, cover = fog_brush.Fog(strip, light, CAMERA).over(AIR, np.zeros((*strip.shape, 3), F), np.zeros(strip.shape, F))
    colour = trail.finish(strip, AIR, colour, np.zeros(strip.shape, F))
    return looped(np.dstack([colour, cover]), round(MELT * strip.scale))


def looped(picture, melt):
    """What runs past the loop's end fades in over its start, so the last
    column leads into the first."""
    held = np.dstack([picture[..., :3] * picture[..., 3:], picture[..., 3:]])
    long = held.shape[1] - melt
    share = smooth(0.0, 1.0, np.linspace(0, 1, melt, dtype=F))[None, :, None]
    out = held[:, :long].copy()
    out[:, :melt] = held[:, long:] * (1 - share) + held[:, :melt] * share
    return np.dstack([out[..., :3] / np.maximum(out[..., 3:], 1e-4), out[..., 3:]])
