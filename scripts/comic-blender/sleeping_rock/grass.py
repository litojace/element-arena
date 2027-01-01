"""The grass at its foot, in front of it: it stays when the stone goes."""
import math

import trailkit  # noqa: F401
import model
import numpy as np
from stage_props.parts import tufts

from .views import AWAY, MIDDLE


def build(camera, look_only=False):
    x0, y0 = camera.spot(MIDDLE, AWAY)
    ring = np.concatenate([np.linspace(math.pi * 0.98, math.pi * 1.36, 8), np.linspace(math.pi * 1.64, math.pi * 2.02, 8)])
    tufts([(x0 + 0.53 * math.cos(a), y0 + 0.42 * math.sin(a)) for a in ring], 0.075)
    model.sun()
    model.sky()
    return camera
