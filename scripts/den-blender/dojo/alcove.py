"""In the alcove: the hanging scroll with its one round stroke, on the room's
own axis and high, so the ring shows over a lone champion's ears; and cherry
branches in a two-glaze vase, aside."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from foliage import leaf_to_us
from kinds import THING
from kit import TAU, Shape
from outlines import rect
from pictures import places
from room import FOCAL, MIDDLE, UNIT, WALL, on_wall

from . import palette as P
from .shell import ALCOVE_DEEP, ALCOVE_FLOOR

BACK = -(ALCOVE_DEEP / UNIT) + 1.0  # the recess's own wall
SCROLL = places("dojo")["scroll"]
VASE, VASE_AWAY, VASE_SIZE = 986.0, WALL + 0.34, 0.88
PINK, PINK_DEEP = "#f7bccd", "#ee9db5"


def _round_stroke(s, r, x, z):
    """One brush stroke, heavy where it starts, dry where it ends."""
    a = np.linspace(math.radians(118), math.radians(118 - 318), 90)
    t = np.linspace(0, 1, 90)
    half = r / 23.5 * (4.6 * np.clip(t / 0.045, 0.02, 1) ** 0.5 * (1 - 0.72 * t ** 1.3) + 0.35 * np.sin(t * 40))
    edge = lambda way: [(x + (r + way * h) * math.cos(b), z + (r + way * h) * math.sin(b)) for b, h in zip(a, half)]
    out, inn = edge(1), edge(-1)
    for i in range(len(a) - 1):
        s.slab([out[i], inn[i], inn[i + 1], out[i + 1]][::-1], -0.7, 0.2)


def _far_hills(s, wide, foot):
    """Two hills in thin ink along the paper's foot, the far one paler."""
    for shade, out, humps in (("#d3c6b0", -0.3, ((-0.16, 0.30, 25), (0.33, 0.20, 15))), ("#a99c8c", -0.5, ((0.20, 0.26, 17), (-0.34, 0.20, 11)))):
        rise = lambda t: 3 + sum(tall * math.exp(-(((t - at) / (broad * 0.6)) ** 2)) for at, broad, tall in humps)
        top = [(t * wide, foot + rise(t)) for t in np.linspace(0.5, -0.5, 50)]
        s.use(P.plain(shade, worn=0, rough=0.9)).slab([(-wide / 2, foot), (wide / 2, foot), *top], out, 0.2)


def scroll():
    u, r0, r1, wide = SCROLL["x"], SCROLL["y0"], SCROLL["y1"], SCROLL["w"]
    tall, head, hem = r1 - r0, 10.0, 24.0  # the cloth over the paper and under it
    paper_wide, paper_tall = wide - 26, tall - head - hem
    s = on_wall("scroll", u, r0, 2, out=BACK)
    s.use(P.cloth("#6a4a34"))
    for x in (-1, 1):  # two cords, up behind the alcove's head board
        s.tube([(x * wide * 0.27, -3, -1), (x * wide * 0.27, -3, 26)], 1.0, 6)
    s.use(P.cloth("#c9b37f", "#bba26c")).slab(rect(wide, tall, 0, -tall / 2), -2.0, 0)
    s.use(P.cloth("#b98338", "#a5702b"))
    for z, deep in ((-head / 2, head), (-tall + hem / 2, hem)):
        s.slab(rect(wide, deep, 0, z), -2.5, 0)
    s.use(P.plain(P.PAPER, second="#eee0c2", worn=0, mottle=0.05)).slab(rect(paper_wide, paper_tall, 0, -head - paper_tall / 2), -2.9, 0)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    ring = SCROLL["ring"]
    ink = on_wall("round-stroke", u, ring["y"], 3, out=BACK + 3.0)
    _far_hills(ink, paper_wide, ring["y"] - (r0 + head + paper_tall))
    ink.use(P.plain("#2b2226", worn=0, rough=0.9))
    _round_stroke(ink, ring["r"], 0, 0)
    ink.use(P.plain(P.HOT, worn=0)).slab(rect(9, 11, 48, -36), -0.6, 0.2)
    kit.stand(ink.mesh(), (0, 0, 0), index=THING)
    s = on_wall("scroll-rods", u, r0, 4, out=BACK)
    for z, over in ((0, 3), (-tall, 9)):
        s.use(P.dark()).tube([(-wide / 2 - over, -3, z), (wide / 2 + over, -3, z)], 4.2, 14)
        if over > 5:
            s.use(P.lacquer())
            for x in (-1, 1):
                s.tube([(x * (wide / 2 + 3), -3, z), (x * (wide / 2 + 12), -3, z)], 6.0, 16)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def flower(s, at, big, turn=0.0):
    """A cherry flower that looks at us."""
    x, y, z = at
    s.use(P.cloth(PINK, PINK_DEEP))
    for k in range(5):
        a = turn + k * TAU / 5 + math.pi / 2
        s.ball((x + 0.62 * big * math.cos(a), y - 0.10 * big, z + 0.62 * big * math.sin(a)), big * 0.50, (1, 0.30, 1), 3)
    s.use(P.cloth("#d9647f")).ball((x, y - 0.18 * big, z), big * 0.26, (1, 0.6, 1), 2)
    s.use(P.plain(P.GOLD, worn=0))
    for k in range(5):
        a = turn + (k + 0.5) * TAU / 5 + math.pi / 2
        s.ball((x + 0.30 * big * math.cos(a), y - 0.34 * big, z + 0.30 * big * math.sin(a)), big * 0.075, n=2)


def flowers():
    s = Shape("ikebana", 5)
    s.use(P.lacquer()).box((0, 0, 0.022), (0.50, 0.30, 0.026), 0.008)
    for x in (-0.19, 0.19):
        s.box((x, 0, 0.005), (0.05, 0.24, 0.018), 0.004)
    belly = [(0.075, 0.036), (0.088, 0.045), (0.135, 0.10), (0.152, 0.16), (0.138, 0.23), (0.085, 0.29), (0.062, 0.325), (0.066, 0.35), (0.092, 0.372)]
    radius = lambda z: float(np.interp(z, [p[1] for p in belly], [p[0] for p in belly]))
    s.use(P.plain("#3f629b", second="#32508a", rough=0.18, worn=0)).lathe(belly, 48, close=False)
    n = 72
    run = [0.215 + 0.030 * math.sin(3 * a) + 0.022 * math.sin(7 * a + 1) for a in np.linspace(0, TAU, n + 1)]
    s.use(P.plain("#a5d8c2", second="#8fc9b2", rough=0.16, worn=0))
    s.sheet([[((radius(z) + 0.005) * math.cos(a), (radius(z) + 0.005) * math.sin(a), z) for a, foot in zip(np.linspace(0, TAU, n + 1), run) for z in (foot + (0.372 - foot) * k,)] for k in np.linspace(0, 1, 14)])
    s.use(P.plain("#2a3550", worn=0)).lathe([(0.088, 0.366), (0.055, 0.340), (0.004, 0.338)], 36, close=False)
    crack = [(0.05, 0.31), (0.075, 0.27), (0.058, 0.24), (0.085, 0.20), (0.070, 0.165)]
    s.use(P.brass()).tube([(x, -math.sqrt(max((radius(z) + 0.007) ** 2 - x * x, 0)), z) for x, z in crack], 0.0045, 6)
    bark = P.timber("#6d4a36", "#4b3024", worn=0.1, vary=0)
    s.use(bark)
    # One branch tall, one low: the tall one bends away from the
    # scroll once the whole is mirrored.
    tall = [(0.0, 0, 0.33), (-0.03, -0.02, 0.45), (-0.11, -0.03, 0.56), (-0.13, -0.03, 0.70), (-0.22, -0.02, 0.84), (-0.23, -0.02, 0.97)]
    low = [(0.01, 0, 0.33), (0.06, -0.04, 0.43), (0.17, -0.07, 0.49), (0.27, -0.08, 0.49)]
    s.tube(tall, [0.019, 0.017, 0.014, 0.011, 0.008, 0.004], 9)
    s.tube(low, [0.015, 0.012, 0.009, 0.004], 9)
    s.tube([(-0.13, -0.03, 0.68), (-0.05, -0.05, 0.77), (-0.03, -0.05, 0.87)], [0.010, 0.007, 0.003], 8)
    for at, big, turn in (((-0.10, -0.06, 0.55), 0.052, 0.2), ((-0.145, -0.06, 0.70), 0.060, 0.9), ((-0.215, -0.05, 0.83), 0.066, 0.4), ((-0.235, -0.04, 0.965), 0.048, 0.1), ((-0.045, -0.08, 0.78), 0.056, 0.6), ((0.07, -0.08, 0.44), 0.054, 0.3), ((0.175, -0.11, 0.495), 0.062, 0.8), ((0.265, -0.11, 0.49), 0.044, 0.2)):
        flower(s, at, big, turn)
    s.use(P.cloth(PINK_DEEP))
    for at in ((-0.028, -0.06, 0.885), (-0.17, -0.05, 0.765), (0.22, -0.10, 0.525)):
        s.ball(at, 0.020, (0.8, 0.8, 1.2), 3)
    s.use(P.plain("#7fb765", second="#67a053", worn=0))
    for at, way in (((-0.07, -0.04, 0.50), 2.7), ((-0.19, -0.03, 0.80), 0.4), ((0.12, -0.07, 0.47), -0.6), ((-0.13, -0.03, 0.62), 0.5)):
        leaf_to_us(s, at, way, 0.095)
    s.use(P.cloth(PINK, PINK_DEEP))
    for x, y in ((-0.17, -0.09), (0.18, -0.10)):
        s.ball((x, y, 0.038), 0.024, (1, 0.7, 0.18), 2)
    kit.stand(s.mesh(), ((VASE - MIDDLE) / FOCAL * VASE_AWAY, VASE_AWAY, ALCOVE_FLOOR), VASE_SIZE, index=THING, mirror=True)


def build():
    scroll()
    flowers()
