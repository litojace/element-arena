"""Round and flat parts turned to any side: dials, rings, studs."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING


def stood(s, index=THING):
    """A finished thing, in the scene."""
    kit.stand(s.mesh(), (0, 0, 0), index=index)


def facing(tilt):
    """The two ways across a plate that faces us, its face turned up by
    `tilt`, and the way it faces."""
    c, s = math.cos(tilt), math.sin(tilt)
    return np.array((1.0, 0, 0)), np.array((0, s, c)), np.array((0, -c, s))


def around(at, r, tilt=0.0, n=48, begin=0.0, end=math.tau, out=0.0, squash=1.0):
    """Points round a middle, on such a plate."""
    a, b, face = facing(tilt)
    return [tuple(np.array(at) + face * out + a * r * math.cos(t) + b * r * squash * math.sin(t)) for t in np.linspace(begin, end, n + 1)]


def plate(s, at, r, thick, tilt=0.0, n=40):
    """A round plate `thick` deep, its face toward us."""
    face = facing(tilt)[2]
    at = np.array(at, float)
    s.tube([tuple(at - face * thick), tuple(at)], r, n, smooth=False)


def ring(s, at, r, thick, tilt=0.0, **how):
    s.tube(around(at, r, tilt, **how), thick, 10)


def bar(s, a, b, wide, high, deep):
    """A flat bar from a to b, both (x, z), its front at y = deep[0]."""
    (ax, az), (bx, bz) = a, b
    long, turn = math.hypot(bx - ax, bz - az), -math.atan2(bz - az, bx - ax)
    s.box(((ax + bx) / 2, (deep[0] + deep[1]) / 2, (az + bz) / 2), (long, deep[1] - deep[0], high), wide, (0, turn, 0))
