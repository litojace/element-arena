"""The wave that stands: the breaker rising where it is, then held as it
begins to curl, its water still climbing the face and dropping off the lip, in
a loop with no seam (chapter 2's other waves). Gone to ice: shallows_ice."""
import numpy as np
from scipy.interpolate import PchipInterpolator

import trailkit  # noqa: F401
from noise import mix, rgb, smooth
from standing import faces_of

from . import breaker, splash, stage, water
from .foam import WHITE
from .thrown import Thrown

HELD = -0.33  # the breaker's moment it is held at (seconds before it lands)
LASTS = 800  # ms the loop takes
RISES = 1500  # ms it takes to rise, where it stands
SWAYS = 0.03  # it leans on and back by so many seconds of its life
CLIMBS = breaker.CLIMBS * LASTS / 1000  # how far its water climbs in a loop
# ms -> the breaker's moment: it rises slower and slower
_LIFE = PchipInterpolator([-RISES, -1000, -580, -240, 0], [-2.0, -1.28, -0.74, -0.42, HELD])
_TALL = PchipInterpolator([-RISES, -1250, -950, 0], [0.12, 0.62, 1, 1])  # out of flat water


def moment(ms):
    """The breaker's moment it is like: rising, then swaying where it stands."""
    return float(_LIFE(ms)) if ms < 0 else HELD + SWAYS * np.sin(2 * np.pi * ms / LASTS)


def points(ms):
    """The sheet of water and its points on the ground."""
    s, v, age, at, up, wide = breaker.shape(moment(ms), stage.HIGH, run=breaker.RUN(HELD))
    return s, v, age, *stage.place(s, at), up * _TALL(min(ms, 0)), stage.HIGH * wide[:, None] ** 0.5


def skin(s, v, age, ms):
    """What lies on it. Its water climbs all the time; through the loop, as one
    run of it fades, the run a loop behind takes over."""
    here = lambda at: breaker.skin(s, v, age, HELD, at / LASTS * CLIMBS)
    if ms <= 0:
        return here(ms)
    return tuple(a + (b - a) * ms / LASTS for a, b in zip(here(ms), here(ms - LASTS)))


def falling(ms):
    """Drops off the lip: each falls once in a loop, from its own moment, the
    first of them just before it stands."""
    r = np.random.default_rng(75)
    many = 46
    s = r.uniform(-1.7, 1.5, many)
    at = breaker.lip(HELD, s, stage.HIGH, stage.place)
    speed = np.column_stack([*(stage.AHEAD[:, None] * r.uniform(0.2, 1.3, many)), r.uniform(-0.2, 1.1, many)])
    fallen = (ms / LASTS - r.random(many)) % 1 * LASTS / 1000
    size, tone = 0.011 + 0.024 * r.random(many) ** 2.0, r.random(many)
    off = ms / 1000 - fallen > -0.5
    at, speed, size, _ = Thrown(*(a[off] for a in (-fallen, at, speed, size, tone))).when(0)
    splash.drops("falling", at, speed, size)


def stand(name, x, y, up, out, colour, **how):
    p = np.stack([x, y, up], -1) + breaker.normals(x, y, up) * out[..., None]
    p[..., 2] = np.maximum(p[..., 2], -0.02)
    water.stand(name, p.reshape(-1, 3), faces_of(x.shape), colour.reshape(-1, 3), **how)


def build(ms):
    """The wave at a moment of drawings.py."""
    s, v, age, x, y, up, size = points(ms)
    col, white, out = skin(s, v, age, ms)
    stand("swell", x, y, up, out * size, mix(col, rgb(WHITE), white))
    falling(ms)
