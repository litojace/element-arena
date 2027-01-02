"""Behind the park: two ranges of wooded hills in the haze."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS

from .view import EYE, FAR, WIDE, across

# How far, the row of its crest over the horizon, how much that wanders, how
# tall its trees are (px) and how many stand on its slope.
RANGES = ((30, 74, 18, 74, 190), (52, 140, 26, 46, 420))
KINDS = (("oak", "green"), ("oak", "deep"), ("fir", "fir"), ("fir", "fir"), ("oak", "lime"), ("birch", "lime"))


def build(grove, r):
    for y0, crest, wander, tall, many in RANGES:
        top = lambda c: crest + wander * (math.sin(c / 330 + y0) + 0.5 * math.sin(c / 142 + 2 * y0))
        point = lambda c, up, y: (across(c, y), y, EYE + up * y / FAR)
        s = kit.Shape(f"hill{y0}").use(kit.hue("#8fc06a", second="#a9d07a", rough=1, mottle=0.3, grain=2, worn=0, vary=0))
        cols = np.linspace(-200, WIDE + 200, 120)
        s.sheet([[point(c, 10 + (top(c) - 10) * k, y0 + 10 * k) for c in cols] for k in np.linspace(0, 1, 12)])
        kit.stand(s.mesh(), (0, 0, 0), index=GRASS)
        # Its crest is wooded without a gap.
        spots = [(c + r.uniform(-5, 5), 1.0) for c in np.arange(-60, WIDE + 60, tall * 0.36)]
        spots += [(r.uniform(-60, WIDE + 60), r.uniform(0.1, 1.0)) for _ in range(many)]
        for i, (c, k) in enumerate(spots):
            habit, greens = KINDS[int(r.integers(len(KINDS)))]
            y = y0 + 10 * k
            high = tall * r.uniform(0.75, 1.25) * (1.15 if habit == "fir" else 1.0)
            grove.stand(habit, greens, int(r.integers(6)), point(c, 10 + (top(c) - 10) * k - high * 0.12, y), high * y / FAR, r.uniform(0, math.tau))
