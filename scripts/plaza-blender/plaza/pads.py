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


TOP = 5  # px: how high the cushion's rim stands


def pad(at):
    # What stands `up` px high is drawn `up` px further up the picture. Each
    # part is set that much nearer to us, so the top lies where players jump.
    low = lambda up: (at[0], at[1] + up)
    s = kit.Shape("pad", 11)  # its collar rests on the pavers, not in their joints
    s.use(kit.hue("#2f3b86", rough=0.5, mottle=0.05, worn=0.3, vary=0))
    rise(s, low(TOP), [(50, 31, 2.0), (50, 31, 3.5), (48.5, 30, 4.6), (45, 27.6, 4.6), (44, 27, 3.6)][::-1])
    s.use(kit.hue("#5b86f2", second="#6f9bfb", rough=0.35, mottle=0.06, bump=0.02, worn=0, vary=0))
    rise(s, low(TOP), [(44.5, 27.3, 3.2), (43, 26.4, TOP), (38, 23.3, 6.2), (28, 17.2, 7.0), (14, 8.6, 7.5), (0.1, 0.1, 7.6)][::-1])
    s.use(kit.hue("#f4f8ff", mottle=0.03, worn=0, vary=0))
    band(s, low(7.6), (29.2, 17.6), (32.2, 19.6), 7.6, 96)
    lay(s, np.array(ARROW) + low(9.4), 9.4, edge=0.6, worn=0.5, deep=2)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
