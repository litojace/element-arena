"""The wave at one moment: a sheet of water bent by section.py, higher in its
middle, which breaks first. Its stripes and its foam are drawn on the water,
which runs up the face and over, so they move as it does."""
import numpy as np
from scipy.interpolate import PchipInterpolator

import trailkit  # noqa: F401
import world_noise as wn
from noise import mix, rgb, smooth
from standing import faces_of

from . import section, water
from .foam import BODY, DEEP, GLOW, THIN, WHITE, heaps

F = np.float32
HALF = 3.1  # how far it reaches to each side of where it hits
# seconds -> how old the breaker is in its middle (section.py LIFE)
AGE = PchipInterpolator([-2.3, -1.7, -1.1, -.62, -.34, -.16, 0, .16, .50, 1.1, 1.8], [0, .35, .95, 1.6, 2.25, 3.05, 4, 4.45, 5.0, 5.7, 6.0])
# seconds -> how far its middle line is from where it will stand as the lip lands
RUN = PchipInterpolator([-2.3, -1.6, -.9, -.4, 0, .3, .8, 1.6, 2.4], [-9.6, -6.0, -2.9, -1.05, 0, .55, 1.0, 1.25, 1.3])
LATER = 0.13  # each unit to the side breaks so many seconds later


def shape(t, high, rows=520, columns=760, run=None):
    """Points of the sheet (along the crest, along the cut) and what of the
    water each is: `s`, `v`, its age, and how high it stands there. `run`: how
    far it has come, if not as far as it has by then."""
    s = np.linspace(-HALF, HALF, columns, dtype=F)
    v = np.linspace(0, 1, rows, dtype=F)
    wide = np.clip(1 - (np.abs(s + 0.15) / HALF) ** 2.2, 0, 1) ** 0.9
    uneven = 1 + 0.10 * (wn.at(s, s * 0, 1.1, 611, 2) - 0.5) * 2
    weak = 1 - 0.65 * smooth(0.45, 0.0, wide) * smooth(0.5, 0.0, t)  # its ends only swell, and go down with the rest
    torn = (wn.at(s, s * 0, 0.34, 612, 2) - 0.5) * 1.1 * smooth(-0.9, -0.3, t) * smooth(0.5, 0.1, t)
    age = np.clip(AGE(t - LATER * np.abs(s)) * weak + torn, 0, section.AGES[-1])
    ahead, up = section.cut(age, v)
    tall = high * wide * uneven
    lag = -0.10 * s ** 2  # its ends trail behind its middle
    at = ((RUN(t) if run is None else run) - 0.88 * high + lag)[:, None] + ahead * (0.25 + 0.75 * wide)[:, None] * high
    grid = np.broadcast_arrays(s[:, None], v[None], age[:, None])
    return *grid, at, up * tall[:, None], wide


def lip(t, s, high, place):
    """Where the lip's edge is, at places s along the crest."""
    every, _, _, at, up, _ = shape(t, high, rows=201)
    here = round(section.LIP * 200)
    along = every[:, 0]
    x, y = place(s, np.interp(s, along, at[:, here]))
    return np.stack([x, y, np.interp(s, along, up[:, here])], -1)


CLIMBS = 0.42  # the water climbs the face, in shares of the cut a second


def painted(s, v, age, t, run):
    """Each point's colour and how white it is, the water on it having
    climbed by `run`."""
    w = v - run
    pull = wn.at(s * 1.0 + 0.35 * v, w * 0.55, 0.115, 621, 3)
    broad = wn.at(s, w * 1.2, 0.8, 622, 3)
    face = smooth(0.06, 0.50, v + (broad - 0.5) * 0.16)
    col = mix(rgb(DEEP), rgb(BODY), face)
    col = mix(col, rgb(THIN), smooth(0.30, 0.56, v + (broad - 0.5) * 0.10) * 0.9)
    # the sun comes through where it is thin, just under the crest
    col = mix(col, rgb(GLOW), smooth(0.34, 0.50, v) * smooth(0.66, 0.52, v) * smooth(0.8, 2.0, age) * 0.55)
    back = smooth(0.66, 1.0, v)
    col = mix(col, mix(rgb(BODY), rgb(DEEP), back), smooth(0.60, 0.74, v) * 0.8)
    col = mix(col, rgb("#e6fbf3"), smooth(0.60, 0.74, pull) * 0.55)
    col = mix(col, rgb("#16748f"), smooth(0.40, 0.26, pull) * 0.42)
    return col, whiteness(s, v, w, age, t)


def whiteness(s, v, w, age, t):
    lace = wn.at(s, w * 2.2, 0.13, 631, 3) - 0.5
    fine = wn.at(s, w * 2.2, 0.05, 632, 2) - 0.5
    ragged = lace * 1.1 + fine * 0.5
    # along the lip, more as it throws itself over
    breaking = smooth(0.9, 2.4, age)
    reach = 0.018 + 0.045 * breaking + 0.03 * (wn.at(s, s * 0, 0.45, 633, 2) - 0.3)
    lip = smooth(1.0, 0.0, (np.abs(v - section.LIP - 0.03) - reach) / 0.045 + 0.5 + ragged * 1.5) * smooth(0.6, 1.4, age)
    # left behind in tongues down its back
    tongue = 0.05 + 0.22 * smooth(0.42, 0.68, wn.at(s, s * 0, 0.50, 634, 2)) * breaking
    down = smooth(0.35, -0.10, (v - section.CREST + 0.05 - tongue) / 0.16 + ragged * 1.9) * (v > section.LIP) * smooth(0.9, 1.8, age)
    # boiling at its foot, before it and behind
    foot = smooth(0.25, -0.15, (v - 0.055) / 0.09 + ragged * 1.8)
    heel = smooth(0.30, -0.10, (0.93 - v) / 0.10 + ragged * 1.8) * 0.9
    # once it has come down, white all over, then open lace on thin water
    fallen = smooth(4.0, 4.7, age)
    spent = smooth(5.0, 6.0, age)
    thick = smooth(-0.34, 0.06, ragged + 0.22 * smooth(1.0, 0.3, t))
    open_ = smooth(0.09, 0.0, np.abs(ragged) - 0.03 + 0.05 * smooth(1.2, 2.3, t))
    all_ = fallen * ((1 - spent) * thick + spent * open_)
    return np.clip(np.maximum.reduce([lip, down, foot, heel, all_]), 0, 1).astype(F)


def film(t):
    """How far it has thinned out into a film, 0 to 1."""
    return smooth(0.75, 1.45, t)


def cover(s, v, white, t):
    """How much of the sand it hides: all, until it is a thin film that runs
    off and leaves the sand wet, its foam last."""
    spent, gone = film(t), smooth(1.3, 2.2, t)
    # (the film is two layers deep, so each hides less than what is seen)
    hides = np.maximum(1 - 0.70 * spent - 0.17 * gone, white * (1 - 0.15 * gone))
    # its edge lies in tongues, and draws back
    tongues = (wn.at(s, s * 0, 0.55, 651, 3) - 0.25) * 0.55 * spent
    front = smooth(0.0, 0.05 + 0.10 * spent, v - np.maximum(tongues, 0))
    back = smooth(1.0, 0.95 - 0.25 * spent, v + np.maximum(tongues, 0) * 0.6)
    sides = smooth(0, 0.30 * spent + 0.001, 1 - np.abs(s) / HALF)
    return np.where(spent > 0, hides * front * back * sides, 1.0).astype(F)


def swallowed(s, v, up, t):
    """How much of the fallen wave its own splash has taken in: what lies low
    before the crest, where the splash stands (else its toe pokes out of the
    white water, cut off flat by the sand). The hollow beside it stays."""
    spread = smooth(0.25, 0.45, t)  # the splash grows, along the crest and up
    low = smooth(0.72, 0.64, v) * smooth(0.20 + 0.30 * spread, 0.12 + 0.13 * spread, up)
    far = 0.48 + 0.12 * smooth(0.12, 0.18, t) + 0.75 * spread
    there = smooth(far, far - 0.14 - 0.26 * spread, s)
    return smooth(0.06, 0.12, t) * smooth(0.64, 0.48, t) * low * there


def normals(x, y, z):
    """Which way the sheet faces, at each of its points."""
    p = np.stack([x, y, z], -1)
    n = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0))
    return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)


def skin(s, v, age, t, run):
    """What lies on the sheet once its water has climbed by `run`: its
    colour, how white it is, and how far it stands out from it."""
    col, white = painted(s, v, age, t, run)
    w = v - run
    heap = heaps(s, w * 2.6, 0.20, 641)
    ripple = (wn.at(s + 0.35 * v, w * 0.55, 0.16, 621, 2) - 0.5) * 0.030 * (1 - white)
    return col, white, white * (0.012 + 0.075 * heap) + ripple


def build(t, place, high):
    s, v, age, at, up, wide = shape(t, high)
    x, y = place(s, at)
    col, white, out = skin(s, v, age, t, t * CLIMBS)
    size = high * wide[:, None] ** 0.5
    p = np.stack([x, y, up], -1) + normals(x, y, up) * (out * size)[..., None]
    p[..., 2] = np.maximum(p[..., 2], -0.02)
    col = mix(col, mix(rgb(THIN), rgb(GLOW), 0.5), film(t) * 0.75)
    col = mix(col, rgb(WHITE), white)
    hides = cover(s, v, white, t) * (1 - swallowed(s, v, p[..., 2], t))
    water.stand("breaker", p.reshape(-1, 3), faces_of(s.shape), col.reshape(-1, 3), hides.ravel())
