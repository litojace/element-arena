"""The four gas burners set into the counter (the court's hazards): a steel
rim, a dark enamel pan, a brass burner with its pilot flames, and an iron
grate one can walk over."""
import math

import courtkit  # noqa: F401
from kinds import LITTLE
from kit import TAU, hue

from . import palette as P
from .built import Built

ARMS, JETS = 4, 24


def burner(name, x, y, r):
    s = Built(name)
    # How far its flames reach: a round of the game's px, as the game measures
    # it. A dull hairline, so that nobody takes it for a fighter's ring.
    s.use(P.plain(P.HEAT_EDGE, worn=0)).rod([(x + (r - 1) * math.cos(t), y + (r - 1) * math.sin(t), 0) for t in (TAU * i / 96 for i in range(97))], 0.7, 6)
    s.use(P.steel()).round(x, y, [(r, 0), (r, 1.4), (r - 1.6, 2.6), (r - 5, 2.6), (r - 7.5, 0.6), (r - 9, -3)], 72, close=False)
    s.use(P.enamel("#5d5761", "#524c57", rough=0.35, worn=0)).round(x, y, [(r - 8, -2), (r - 12, -5.5), (r * 0.55, -6.5), (r * 0.36, -5), (r * 0.34, -4), (0.1, -4)], 72, close=False)
    # The burner: its brass crown, the dark cap on it.
    s.use(P.brass()).round(x, y, [(r * 0.33, -5), (r * 0.33, 0), (r * 0.30, 1.6), (r * 0.24, 2.0)], 48, close=False)
    s.use(P.enamel("#4a444d", worn=0.3)).round(x, y, [(r * 0.25, 1.4), (r * 0.25, 3.2), (r * 0.21, 4.4), (r * 0.08, 5.0), (0.1, 5.0)], 48, close=False)
    # The grate: a ring on four arms, whose ends rest on the rim.
    s.use(P.iron()).ring(x, y, 4.2, r * 0.70, 2.1, 64)
    for k in range(ARMS):
        t = TAU * (k + 0.5) / ARMS
        out = lambda q, up: (x + r * q * math.cos(t), y + r * q * math.sin(t) * 0.65, up)
        s.rod([out(0.40, 4.6), out(0.44, 4.8), out(0.90, 4.8), out(0.955, 2.6)], [1.7, 2.2, 2.2, 2.0], 8)
    return s.done()


def pilot(name, x, y, r):
    """Small blue flames all round the crown."""
    s = Built(name)
    for tone, high, thick in (("#5f9cf2", 4.6, 1.5), ("#cfe6ff", 2.6, 0.8)):
        s.use(hue(tone, glow=1.0, mottle=0, worn=0, vary=0))
        for k in range(JETS):
            t = TAU * k / JETS
            a, b = x + r * 0.345 * math.cos(t), y + r * 0.345 * math.sin(t) * 0.65
            s.rod([(a, b, -1.0), (a, b, 0.6), (a, b, high - 1)], [thick * 0.7, thick, 0.15], 6)
    return s.done(LITTLE)


def stand(hazards):
    for k, h in enumerate(hazards):
        burner(f"burner-{k}", h["x"], h["y"], h["radius"])
        pilot(f"pilot-{k}", h["x"], h["y"], h["radius"])
