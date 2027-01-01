"""Small things that grow or lie in a bed: moss cushions and river pebbles."""
import math

import courtkit  # noqa: F401
from kit import hue

from .build import at

MOSS = "#7f9c48", "#698a3f", "#93ad55"
STONES = "#e9e4d6", "#cfc8b6", "#b9b3a4"


def cushion(s, x, y, up, r):
    """A soft hump of moss."""
    tone = MOSS[s.rnd.randrange(3)]
    s.use(hue(tone, second="#58773a", mottle=0.18, grain=40, bump=0.6, worn=0, vary=0))
    return s.ball(at(x, y, up), r / 100, (1.15, 0.9, 0.62), 2, 0.18)


def pebbles(s, x, y, up, reach, many):
    """River stones strewn round a spot, `reach` px out."""
    for _ in range(many):
        a, d = s.rnd.uniform(0, math.tau), reach * (0.72 + 0.40 * s.rnd.random())
        q = s.rnd.uniform(1.5, 2.9)
        s.use(hue(STONES[s.rnd.randrange(3)], mottle=0.06, worn=0.1, vary=0))
        s.ball(at(x + d * math.cos(a), y + d * 0.55 * math.sin(a), up + q * 0.2), q / 100, (1.25, 1, 0.6), 2, 0.12)
    return s
