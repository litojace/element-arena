"""A big mossy stone in the grass, for somebody to stand behind."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import THING

from .parts import flat_foot, tufts

AWAY = 9.0


def build(camera, look_only=False):
    x0, y0 = camera.spot(1775, AWAY)
    s = kit.Shape("mossy-stone", 6)
    s.use(kit.painted("mossy-stone", "#e0cda4", second="#bba685", moss="#8a9a4c", mottle=0.22, grain=9, bump=0.8, worn=0.25, vary=0))
    s.ball((0, 0, 0.42), 1, (0.90, 0.60, 0.58), 5, 0.20)
    s.ball((0.80, -0.30, 0.10), 1, (0.17, 0.15, 0.13), 4, 0.28)
    kit.stand(flat_foot(s.mesh()), (x0, y0, 0), index=THING)
    tufts([(x0 + 0.90 * math.cos(a), y0 + 0.60 * math.sin(a)) for a in np.linspace(math.pi * 1.0, math.pi * 2.0, 30)], 0.12)
    model.sun()
    model.sky()
    return camera
