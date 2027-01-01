"""The stone paths: worn cobbles of mixed sizes, bedded in sand."""
import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE

from . import palette as P
from .cobbles import FLAT, laid
from .stones import lay, rounded

JOINT = 1.25   # px, half of what parts two stones


def cobbles():
    return [kit.hue(c, second=P.COBBLES[(i + 3) % len(P.COBBLES)], mottle=0.06, grain=9, bump=0.12, worn=0.05, vary=0) for i, c in enumerate(P.COBBLES)]


def outline(ring):
    """A stone's own outline in its share of the ground: drawn in by the
    joint, its corners worn round."""
    mid = ring.mean(0)
    reach = np.hypot(*((ring - mid) / (1, FLAT)).T).mean()
    return rounded(rounded(rounded(mid + (ring - mid) * (1 - JOINT / reach)), 0.27), 0.25)


def pave(where, window):
    x0, x1, y0, y1 = window
    s, stones, r = kit.Shape("cobbles", 3), cobbles(), np.random.default_rng(32)
    for ring, _ in laid(where):
        x, y = ring.mean(0)
        tone, sunk, tilt = int(r.integers(len(stones))), r.uniform(-0.7, 0.3), r.normal(0, 0.012, 2)
        if x0 < x < x1 and y0 < y < y1:
            lay(s.use(stones[tone]), outline(ring), 2.5 + sunk, edge=3.8, worn=1.5, dome=0.4, tilt=tilt)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
