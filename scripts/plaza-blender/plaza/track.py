"""The dash track: a rubber lane with its white lines, in a concrete edging."""
import plazakit  # noqa: F401
import kit
from kinds import LITTLE

from . import palette as P
from .ovals import band


def lay(track):
    at, ro, ri = (track["cx"], track["cy"]), track["ro"], track["ri"]
    s = kit.Shape("track", 9)
    grown = lambda r, by: (r[0] + by, r[1] + by)
    across = lambda k: tuple(ri[i] + (ro[i] - ri[i]) * k for i in (0, 1))
    s.use(kit.hue(P.RUBBER, second=P.RUBBER_DEEP, mottle=0.05, grain=60, bump=0.25, worn=0, vary=0))
    band(s, at, ri, ro, 2.4)
    edge = kit.hue(P.CONCRETE, mottle=0.07, grain=20, worn=0.15, vary=0)
    for inner, outer in ((ro, grown(ro, 8)), (grown(ri, -8), ri)):
        s.use(edge)
        band(s, at, inner, outer, 3.2)
    s.use(kit.hue(P.LINE, mottle=0.04, bump=0.1, worn=0, vary=0))
    for middle, half in ((ro, 2), (ri, 2), (across(1 / 3), 1.1), (across(2 / 3), 1.1)):
        band(s, at, grown(middle, -half), grown(middle, half), 3.4)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
