"""The four bounce pads: a blue cushion in a steel collar, its ring and arrow
on top."""
import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE

from .ovals import band, rise
from .stones import lay

# The arrow, px from the pad's middle: today's.
ARROW = ((0, -12), (9, -2), (4, -2), (4, 8), (-4, 8), (-4, -2), (-9, -2))


def pad(at):
    s = kit.Shape("pad", 11)
    s.use(kit.hue("#2f3b86", rough=0.5, mottle=0.05, worn=0.3, vary=0))
    rise(s, at, [(50, 31, -1), (50, 31, 5), (48.5, 30, 6.5), (45, 27.6, 6.5), (44, 27, 5)][::-1])
    s.use(kit.hue("#5b86f2", second="#6f9bfb", rough=0.35, mottle=0.06, bump=0.02, worn=0, vary=0))
    rise(s, at, [(44.5, 27.3, 4.5), (43, 26.4, 7), (38, 23.3, 9), (28, 17.2, 10.4), (14, 8.6, 11.2), (0.1, 0.1, 11.4)][::-1])
    s.use(kit.hue("#f4f8ff", mottle=0.03, worn=0, vary=0))
    band(s, at, (29.2, 17.6), (32.2, 19.6), 11.0, 96)
    lay(s, np.array(ARROW) + (at[0], at[1]), 13.2, edge=0.6, worn=0.5, deep=2)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
