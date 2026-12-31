"""The stone paths: rounded cobbles fitted together in sand."""
import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE

from . import palette as P
from .stones import fitted, lay, rounded

SIZE, JOINT = 24, 0.93


def cobbles():
    return [kit.hue(c, second=P.COBBLES[(i + 3) % len(P.COBBLES)], mottle=0.09, grain=9, bump=0.16, worn=0.06, vary=0) for i, c in enumerate(P.COBBLES)]


def pave(where, window):
    """Every path and landing in the window, up to the square's kerb, the
    track's edge and the pond's bank."""
    kerb = where.layout["square"]["rx"] + 16

    def here(x, y):
        out, _ = where.track(x, y)
        return (where.path(x, y) < -8) & (where.square(x, y) > kerb + 3) & (out > 14) & (where.pond(x, y) > 30)

    s, stones, r = kit.Shape("cobbles", 3), cobbles(), np.random.default_rng(31)
    for ring in fitted(window, SIZE, 30, here):
        mid = ring.mean(0)
        ring = rounded(rounded(mid + (ring - mid) * JOINT))
        s.use(stones[int(r.integers(len(stones)))])
        lay(s, ring, 2.6 + r.uniform(-0.6, 0.4), edge=3.6, worn=1.6, dome=0.4)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
