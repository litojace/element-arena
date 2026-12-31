"""The gilded balustrade round the deck's back and sides; its posts carry
round lamps. In front it stays open."""
import math

import trailkit  # noqa: F401
import kit
from heights import palette as P
from heights.props import glow, marble
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow as shine
from teahouse_row.lamps import WARM
from things import gold

from .deck import RX, RY

UP = 0.235
MANY, EVERY = 96, 8
UNLIT = hue("#b9a6e0", second="#e6dcf6", rough=0.25, mottle=0.05, worn=0.2, vary=0)


def uprights():
    """(x, y, whether a post) from one lamp post round the back to the other."""
    for i in range(MANY + 1):
        a = -0.05 * math.pi + 1.10 * math.pi * i / MANY
        yield 0.965 * RX * math.cos(a), 0.965 * RY * math.sin(a), i % EVERY == 0


def stand(lit, shine_out=True):
    s = Shape("rail")
    spots = list(uprights())
    line = lambda z, k=1.0: [(x * k, y * k, z) for x, y, _ in spots]
    s.use(marble(0))
    for z, half, thick in ((0.014, 0.034, 0.014), (UP - 0.014, 0.036, 0.013)):
        s.sheet([line(z - thick, 1 - half / 2.3), line(z - thick, 1 + half / 2.3), line(z + thick, 1 + half / 2.3), line(z + thick, 1 - half / 2.3), line(z - thick, 1 - half / 2.3)], smooth=False)
    s.use(gold()).tube(line(UP - 0.034), 0.008, 6)
    ends = (spots[0], spots[-1])
    for x, y, post in spots:
        if not post:
            s.use(marble(0)).lathe([(0.013, 0.028), (0.020, 0.07), (0.010, 0.125), (0.014, 0.175), (0.017, UP - 0.036)], 10, (x, y, 0))
            continue
        big = 1.22 if (x, y, post) in ends else 1.0
        high, w = UP * big + 0.012, 0.064 * big
        s.use(marble(0)).box((x, y, high / 2), (w, w, high), 0.007)
        s.use(marble(1)).box((x, y, 0.018), (w * 1.35, w * 1.35, 0.036), 0.006)
        s.use(gold()).box((x, y, high + 0.007), (w * 1.45, w * 1.45, 0.016), 0.005)
        s.lathe([(0.020 * big, 0), (0.024 * big, 0.008), (0.012 * big, 0.018)], 14, (x, y, high + 0.014))
        r = 0.040 * big
        s.use(glow(P.GLOW, 1.6) if lit else UNLIT).ball((x, y, high + 0.026 + r * 0.9), r, n=3)
        if lit and shine_out:
            shine((x * 0.985, y * 0.985 - 0.06, high + 0.05), 1.5 * big ** 2, WARM, 0.04)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
