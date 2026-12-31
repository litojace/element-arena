"""On the tiles: the play board, the vent, the hook rail, a framed jersey,
the clock's face."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
import wall_clock
from kinds import THING
from outlines import disc, frame, rect, star
from pictures import places
from room import on_wall

from . import palette as P

_CLOCK = places("locker")["clock"]  # its hands are the Lobby's
CLOCK, CLOCK_ROUND = (_CLOCK["x"], _CLOCK["y"]), _CLOCK["r"]
BOARD = (100.0, 296.0, 166.0, 314.0)
VENT = (198.0, 129.0)
RAIL = (1330.0, 1510.0, 180.0)
JERSEY = (-225.0, 251.0)


def board():
    """A play in dots, triangles and arrows; no letters."""
    x0, x1, r0, r1 = BOARD
    w, h = x1 - x0, r1 - r0
    s = on_wall("board", (x0 + x1) / 2, (r0 + r1) / 2)
    s.use(P.plain("#f3f6f6", rough=0.35, worn=0)).slab(rect(w - 14, h - 14), -3, 0)
    frame(s, w, h, 9, 7, P.steel())
    ink = lambda colour: s.use(P.plain(colour, worn=0))
    line = lambda pts, r=1.2: s.tube([(x, -3.4, z) for x, z in pts], r, 6)
    ink(P.MINT)
    line([(-74, -52), (74, -52), (74, 52), (-74, 52), (-74, -52)], 1.0)
    line([(0, -52), (0, 52)], 1.0)
    line([(16 * math.cos(a), 16 * math.sin(a)) for a in np.linspace(0, math.tau, 28)], 1.0)
    ink(P.HOT)
    for x, z in ((-52, 26), (-48, -24), (-24, 0)):
        s.slab(disc(6, x, z, 20), -4.4, -3)
    line([(-42 + 70 * t, 30 + 22 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 14)], 1.5)
    ink("#4f9fc4")
    for x, z in ((38, 22), (32, -20), (56, -2)):
        s.slab([(x - 6, z - 5), (x + 6, z - 5), (x, z + 6)], -4.4, -3)
    s.use(P.steel()).box((0, -8, -h / 2 - 3), (w - 8, 16, 5), 1)  # the pen tray
    for x, colour in ((-50, P.HOT), (-14, "#4f9fc4")):
        s.use(P.plain(colour)).tube([(x - 15, -10, -h / 2 + 3), (x + 15, -10, -h / 2 + 3)], 3.2, 10)
    s.use(P.frame()).box((46, -9, -h / 2 + 5), (32, 11, 9), 1.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def vent():
    s = on_wall("vent", *VENT)
    s.use(P.slot()).slab(rect(92, 30), -2, 0)
    frame(s, 100, 38, 6, 5, P.steel())
    for z in (-10, -3.5, 3, 9.5):
        s.box((0, -3.5, z), (88, 4, 2.2), 0.5, (0.6, 0, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _towel(s, x, top, wide, long, stripe):
    """Over a hook or a rail: soft folds, a stripe near its hem."""
    grid = lambda v0, v1, off: [[(x + (t - 0.5) * wide * (0.62 + 0.38 * min(1, v * 3)), -9 - off - 2.4 * math.sin(t * 15 + v * 2) * min(1, 0.4 + v), top - long * v) for t in np.linspace(0, 1, 30)] for v in np.linspace(v0, v1, 14)][::-1]
    s.use(P.cloth("#f7f3e8", "#ebe5d5")).sheet(grid(0, 1, 0), both=True)
    s.use(P.cloth(stripe)).sheet(grid(0.72, 0.79, 0.5), both=True)
    s.sheet(grid(0.84, 0.88, 0.5), both=True)


def rail():
    x0, x1, row = RAIL
    s = on_wall("rail", (x0 + x1) / 2, row)
    s.use(P.bench()).box((0, -4, 0), (x1 - x0, 8, 17), 1.6)
    s.use(P.steel())
    for x in (-50, 0, 50):
        s.tube([(x, -8, -2), (x, -15, -4), (x, -17, -1), (x, -17, 5)], 1.7, 8)
    _towel(s, -50, 0, 42, 72, P.GOLD)
    s.use(P.plain(P.HOT, rough=0.7)).ball((0, -14, -14), 20, (1, 0.8, 0.72), 3)  # a cap
    s.box((15, -15, -19), (28, 20, 3), 1.2)
    s.use(P.cloth(P.MINT)).tube([(46, -14, 0), (47, -12, -40), (50, -12, -46), (53, -12, -40), (54, -14, 0)], 1.3, 6)
    s.use(P.steel()).ball((50, -12, -54), 8, (1, 0.7, 1), 3)
    s.box((58, -12, -49), (13, 6, 5), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def framed_jersey():
    s = on_wall("framed-jersey", *JERSEY)
    w, h = 150, 182
    s.use(P.plain(P.PAPER, worn=0)).slab(rect(w - 16, h - 16), -3, 0)
    frame(s, w, h, 11, 9, P.bench())
    outline = [(-26, 54), (-10, 57), (0, 49), (10, 57), (26, 54), (42, 26), (27, 18), (26, -58), (-26, -58), (-27, 18), (-42, 26)]
    s.use(P.cloth(P.HOT, "#bd3040")).slab(outline[::-1], -6, -3)
    s.use(P.cloth(P.GOLD)).slab(rect(52.4, 12, 0, -46), -6.8, -4)
    s.slab(star(16, 0, 4), -7.4, -5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (board, vent, rail, framed_jersey):
        thing()
    wall_clock.clock(CLOCK, CLOCK_ROUND, P.frame())
