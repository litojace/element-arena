"""What the baking left on the counter, along its margins: cookies, crumbs and
spilled sprinkles. All of it lies flat, and none of it stops anyone."""
import math

import courtkit  # noqa: F401
import numpy as np
from kinds import LITTLE, THING
from kit import TAU

from game_view import GROUND_Y

from . import icing
from . import palette as P
from .built import Built, drawn_in, raised

# Each cookie: where (px), how big, which way round, and what it is.
COOKIES = (
    (142, 318, 19, 0.3, "chips"), (106, 346, 17, 1.4, "star"),
    (1476, 604, 19, 2.1, "chips"), (1514, 576, 17, 0.7, "heart"),
    (408, 838, 17, 0.5, "star"), (1176, 74, 17, 1.0, "heart"),
)
# Where sprinkles were spilled (px), how far they rolled, and how many.
SPILLS = (214, 74, 62, 20), (1384, 836, 66, 20), (80, 690, 46, 13), (1536, 196, 46, 13), (636, 858, 54, 11), (982, 46, 50, 11)
ODD = 40   # single ones, anywhere near the edge


def outline(shape, n=60):
    """(out, angle) round a cookie, 1 at its widest."""
    for i in range(n):
        t = TAU * i / n
        if shape == "star":
            yield 0.80 + 0.20 * math.cos(5 * t), t
        elif shape == "heart":
            u = math.atan2(math.sin(t), math.cos(t))
            yield 0.62 + 0.38 * abs(math.cos(u / 2)) ** 1.5 - 0.50 * math.exp(-((math.pi - abs(u)) / 0.42) ** 2), t
        else:
            bite = math.exp(-(((t - 5.4) / 0.42) ** 4)) * 0.42
            yield 1 - bite * (1 + 0.12 * math.cos(22 * t)), t


def cookie(name, x, y, r, turn, shape, seed):
    s = Built(name, seed)
    ring = [(x + r * k * math.cos(t + turn), y + r * k * math.sin(t + turn) * GROUND_Y) for k, t in outline(shape)]
    s.use(P.hue("#dfa763", second="#cf9450", rough=0.9, mottle=0.12, grain=36, bump=0.4, worn=0.3, vary=0))
    s.loft([raised(drawn_in(ring, 0.5), 0), raised(ring, 1.3), raised(drawn_in(ring, 0.6), 2.7), raised(drawn_in(ring, 2.2), 3.4), raised(drawn_in(ring, 5), 3.5)])
    if shape == "chips":
        s.use(P.fruit("#6b4331", "#5a3628"))
        for k in range(9):
            t, out = k * 2.4, r * 0.24 * math.sqrt(k + 0.3)
            if math.cos(t + turn - 5.4 - turn) * out < r * 0.5:
                s.orb(x + out * math.cos(t + turn), y + out * math.sin(t + turn) * GROUND_Y, 3.5, 1.7, (1, 1, 0.7), 2)
    else:
        top = drawn_in(ring, 3.4)
        s.use(P.glaze("#f9efe2" if shape == "star" else "#f6a9bf"))
        s.loft([raised(top, 3.1), raised(drawn_in(top, 0.3), 4.0), raised(drawn_in(top, 1.4), 4.5), raised(drawn_in(top, 3), 4.5)])
        for k in range(9):
            t, out = k * 2.4 + seed, r * 0.17 * math.sqrt(k + 0.3)
            icing.sprinkle(s, x + out * math.cos(t), y + out * math.sin(t) * GROUND_Y, 4.8, 0.8, 2.1 * k, P.SPRINKLES[k % 6], long=1.9)
    return s.done(THING)


def crumbs(s, r, x, y, far, n):
    s.use(P.sponge())
    for _ in range(n):
        t, out = r.uniform(0, TAU), far * r.random() ** 0.7
        s.orb(x + out * math.cos(t), y + out * math.sin(t) * GROUND_Y, 0.5, r.uniform(0.7, 1.7), (1.2, 1, 0.7), 1, 0.3)


def margin(r):
    """A spot near the counter's edge, never where people mostly fight."""
    along, off = r.random(), 14 + 120 * r.random() ** 1.5
    return ((off, 40 + 830 * along), (1600 - off, 40 + 830 * along), (1600 * along, 36 + off * 0.5), (1600 * along, 888 - off * 0.5))[r.integers(4)]


def strewn():
    for k, (x, y, big, turn, shape) in enumerate(COOKIES):
        cookie(f"cookie-{k}", x, y, big, turn, shape, 3 + k)
    r = np.random.default_rng(37)
    s, tone = Built("sprinkles"), 0
    spots = [(a + far * u * math.cos(t), b + far * u * math.sin(t) * GROUND_Y) for a, b, far, n in SPILLS for u, t in ((r.random() ** 0.8, r.uniform(0, TAU)) for _ in range(n))]
    for x, y in spots + [margin(r) for _ in range(ODD)]:
        icing.sprinkle(s, x, y, 1.1, 1.15, r.uniform(0, TAU), P.SPRINKLES[tone % 6], long=3.2)
        tone += 1
    for x, y, big, *_ in COOKIES:
        crumbs(s, r, x, y, big * 2.0, 9)
    s.done(LITTLE)
