"""The clock on a den's wall, without its hands."""
import math

import comickit  # noqa: F401
import kit
import materials as M
from kinds import THING
from kit import TAU
from outlines import disc, turned
from room import on_wall


def clock(at, r, rim):
    """A wall clock, `r` round, its rim of `rim`. Its hands are the Lobby's
    own: they tell the real time."""
    s = on_wall("clock", *at)
    round_ = lambda profile, material, n=64: s.use(material).add(*turned(profile, n), smooth=True)
    round_([(r, 0), (r, -7), (r - 1.5, -10), (r - 5, -11), (r - 7.5, -9), (r - 8, -5)], rim)
    s.use(M.plain("#fbf4e2", mottle=0.02, worn=0)).slab(disc(r - 7.6, n=64), -5.0, -1)
    s.use(M.iron())
    for i in range(12):
        a, long = i * TAU / 12, 5.6 if i % 3 == 0 else 3.4
        wide = 1.9 if i % 3 == 0 else 1.1
        at = r - 10.5 - long / 2
        s.box((at * math.sin(a), -5.3, at * math.cos(a)), (wide, 0.8, long), 0.2, (0, a, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
