"""The pond's bank: weathered boulders in a ring just outside the water, moss
on their tops. The water itself is live (plaza-water.ts) and lies over what is
painted inside its edge."""
import math

import plazakit  # noqa: F401
import kit
import nature
import numpy as np
from game_view import UP, UNIT, place
from kinds import THING

from . import palette as P

COUNT = 46


def bank(pond):
    r = np.random.default_rng(61)
    rock = [kit.hue(c, second="#a8a598", mottle=0.10, grain=9, bump=0.35, worn=0.3, moss=P.MOSS, mossy=0.5, vary=0.05) for c in P.BANK]
    kinds = [nature.stone(f"bank{i}", i, rock[i % len(rock)], 0.37, 0.25, 3, 0.18) for i in range(8)]
    for i in range(COUNT):
        a = (i + r.uniform(-0.2, 0.2)) / COUNT * math.tau
        size = r.uniform(0.70, 1.15)
        # A stone on the near bank stands up over the water behind it: it stands
        # that much further out, so the water's edge never cuts it.
        near = max(0.0, math.sin(a))
        x = pond["x"] + math.cos(a) * (pond["rx"] + 15)
        y = pond["y"] + math.sin(a) * (pond["ry"] + 12 + 9 * near)
        spot = [float(v) for v in place(x, y, 0)]
        kit.stand(kinds[int(r.integers(len(kinds)))], spot, size, r.uniform(-0.5, 0.5), index=THING)
