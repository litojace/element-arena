"""Toward us: the counter's rounded edge, the cupboards under it, and in the
middle the oven the four burners belong to."""
import math

import courtkit  # noqa: F401
import numpy as np
from kit import TAU

from . import palette as P
from .backsplash import EAST, WEST
from .built import Built, at
from .cloth import gingham, hang
from .cupboards import door, knob
from .marble import FLOOR, FRONT

OVEN = 700, 900            # round the court's middle
WIDE = 175                 # one bay: four from the oven to each end of the slab, so
                           # that a gap, not a handle, falls where two pictures meet
LIP, DRAWER, KICK = -15, -56, FLOOR + 20
FACE = FRONT - 5           # the cupboards stand a little back under the edge


def edge():
    s = Built("edge")
    marble = P.hue("#e3dcd4", second="#d6cdc8", rough=0.25, mottle=0.06, grain=9, bump=0.03, worn=0.3, vary=0)
    for x0, x1, made in ((WEST, -7, P.oak(0)), (0, 1600, marble), (1607, EAST, P.oak(0))):
        ends = [(FRONT - 14, 0.0), (FRONT - 2, 0.0), (FRONT + 2.5, -1.6), (FRONT + 4.5, -5), (FRONT + 4.5, -10), (FRONT + 2.5, -13.4), (FRONT - 2, LIP), (FRONT - 14, LIP)]
        s.use(made).sheet([[(float(a), b, c) for a, b, c in (at(x, y, up) for x in (x0, x1))] for y, up in ends])
    s.use(P.brass())
    for x in (-3.5, 1603.5):
        s.block(x - 3.5, x + 3.5, FRONT - 14, FRONT + 5.5, LIP - 1, 0.6, 0.01)
    s.done()


def pull(s, x, up, long=23):
    """A brass bar on two feet."""
    s.use(P.brass()).rod([(x - long, FACE + 7, up), (x + long, FACE + 7, up)], 2.1, 10)
    for a in (x - long + 5, x + long - 5):
        s.rod([(a, FACE, up), (a, FACE + 7, up)], 1.5, 8)


def bay(k, x0, x1):
    s, mid = Built(f"bay-{k}"), (x0 + x1) / 2
    s.use(P.lacquer(2)).block(x0, x1, FACE - 30, FACE - 4, KICK, LIP + 2, 0.004)
    door(s, x0 + 3, x1 - 3, FACE, DRAWER + 2, LIP - 3, 7)
    pull(s, mid, (DRAWER + LIP) / 2)
    for a, b, near in ((x0 + 3, mid - 1.5, mid - 11), (mid + 1.5, x1 - 3, mid + 11)):
        door(s, a, b, FACE, KICK + 3, DRAWER - 2)
        knob(s, near, FACE, DRAWER - 26)
    s.done()


def oven():
    """Cream enamel, four knobs (one for each burner), a glass door with the
    light on behind it, a cloth over its rail."""
    x0, x1 = OVEN
    s = Built("oven")
    s.use(P.enamel("#f4ebdd", "#ebe0d0")).block(x0 + 1, x1 - 1, FACE - 30, FACE + 2, KICK - 4, LIP + 2, 0.02)
    s.use(P.steel()).block(x0 + 6, x1 - 6, FACE, FACE + 3, DRAWER + 4, LIP - 4, 0.014)
    for k in range(4):
        x, up = 800 + (k - 1.5) * 42, (DRAWER + LIP) / 2
        disk = lambda q, out: [(x + q * math.cos(t), FACE + out, up + q * math.sin(t)) for t in (TAU * i / 26 for i in range(26))]
        s.use(P.brass()).loft([disk(10.5, 3), disk(10.5, 4), disk(8.5, 4.4)])
        s.use(P.enamel("#7fd0b8")).loft([disk(8.4, 4), disk(7.8, 9), disk(6.4, 10.4)])
        s.use(P.china()).block(x - 1.1, x + 1.1, FACE + 10, FACE + 11.6, up, up + 6.5, 0.004)
    s.use(P.enamel("#f7efe3", "#efe5d6")).block(x0 + 8, x1 - 8, FACE, FACE + 6, KICK + 6, DRAWER - 2, 0.03)
    s.use(P.iron()).block(x0 + 30, x1 - 30, FACE + 4, FACE + 7, KICK + 24, DRAWER - 34, 0.03)
    s.use(P.hue("#f2a24e", second="#d97a3a", glow=0.35, mottle=0.16, worn=0, vary=0)).block(x0 + 36, x1 - 36, FACE + 6, FACE + 7.6, KICK + 30, DRAWER - 40, 0.02)
    s.use(P.iron())
    for up in (KICK + 46, KICK + 62):
        s.rod([(x0 + 38, FACE + 8, up), (x1 - 38, FACE + 8, up)], 0.8, 6)
    # A tray of buns rising on the lower rack.
    for k in range(5):
        s.use(P.plain("#c98444", second="#a9662f")).orb(800 + (k - 2) * 22, FACE + 8, KICK + 51, 9, (1, 0.3, 0.72), 3)
    s.use(P.steel()).rod([(x0 + 18, FACE + 15, DRAWER - 14), (x1 - 18, FACE + 15, DRAWER - 14)], 2.6, 12)
    for x in (x0 + 26, x1 - 26):
        s.rod([(x, FACE + 4, DRAWER - 14), (x, FACE + 15, DRAWER - 14)], 2.2, 8)
    s.done()
    towel(840, 46, FACE + 15, DRAWER - 11)


def towel(x, wide, y, up):
    """Rose gingham, folded over the oven's rail."""
    u, v = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 60))
    over = np.clip(v / 0.12, 0, 1) * np.pi / 2
    down = np.maximum(v - 0.12, 0) * 88
    wave = np.sin(u * 2.5 * 2 * np.pi) * np.clip(down / 50, 0, 1) * 1.8
    hang("towel", x - wide / 2 + u * wide + 1.5 * (u - 0.5) * down / 20, y + 4.2 * np.sin(over) + wave + 1, up + 3.4 * np.cos(over) - down, gingham(u * wide, v * 96, 6.5, "#ec86a4"))


def stand():
    edge()
    for k in range(9):
        bay(f"west-{k}", OVEN[0] - WIDE * (k + 1), OVEN[0] - WIDE * k)
        bay(f"east-{k}", OVEN[1] + WIDE * k, OVEN[1] + WIDE * (k + 1))
    oven()
    s = Built("kick")
    s.use(P.plain("#8a5f68")).block(WEST, EAST, FACE - 22, FACE - 14, FLOOR - 2, KICK + 2, 0.004)
    s.done()
