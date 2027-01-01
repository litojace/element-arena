"""The wave that stands: the breaker rising where it is, then held as it
begins to curl, its water still climbing the face and dropping off the lip, in
a loop with no seam (chapter 2's other waves). Gone to ice: shallows_ice."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

import trailkit  # noqa: F401
from noise import mix, rgb, smooth
from standing import faces_of

from . import breaker, splash, stage, water
from .foam import WHITE, heaps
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


def apron(ms):
    """White water on the sand round its low end, which is open to us and would
    hang over the sand without it: along its foot and across to the tip of its
    back. Points (along it, across it), and how far each stands up."""
    s, _, _, x, y, up, _ = points(ms)
    toe = np.searchsorted(s[:, 0], np.linspace(1.9, breaker.HALF, 40)[:-1])
    ground = np.stack([x, y], -1)
    way = np.concatenate([ground[toe, 0], np.linspace(ground[-1, 0], ground[-1, -1], 40)])
    far = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(way, axis=0).T))])
    on = np.linspace(0, 1, 420)
    way = gaussian_filter1d(np.stack([np.interp(on * far[-1], far, w) for w in way.T], -1), 30, axis=0, mode="nearest")
    side = np.gradient(way, axis=0)[:, ::-1] * (1, -1)
    side /= np.hypot(*side.T)[:, None]
    on, across = np.meshgrid(on, np.linspace(-1, 1, 70), indexing="ij")
    wide = 0.12 * smooth(-0.05, 0.4, on) * smooth(1.10, 0.7, on)
    here = lambda run: heaps(on * far[-1], across * 0.10 + run / LASTS * 0.12, 0.13, 643)
    heap = here(ms) if ms <= 0 else here(ms) + (here(ms - LASTS) - here(ms)) * ms / LASTS
    rise = np.sqrt(np.clip(1 - across ** 2, 0, 1)) * wide * (0.20 + 0.62 * heap)
    at = way[:, None] + (across * wide)[..., None] * side[:, None]
    return at[..., 0], at[..., 1], rise * _TALL(min(ms, 0))


def stand(name, x, y, up, out, colour, **how):
    p = np.stack([x, y, up], -1) + breaker.normals(x, y, up) * out[..., None]
    p[..., 2] = np.maximum(p[..., 2], -0.02)
    water.stand(name, p.reshape(-1, 3), faces_of(x.shape), colour.reshape(-1, 3), **how)


def build(ms):
    """The wave at a moment of drawings.py."""
    s, v, age, x, y, up, size = points(ms)
    col, white, out = skin(s, v, age, ms)
    stand("swell", x, y, up, out * size, mix(col, rgb(WHITE), white))
    x, y, up = apron(ms)
    stand("apron", x, y, up, up * 0, np.broadcast_to(rgb(WHITE), (*x.shape, 3)))
    falling(ms)
