"""The wooden trains: an engine and two cars on a track let into the rug. One
runs to the right, the other to the left. Drawn about the engine facing right."""
import math

import kit
import numpy as np

from kinds import GROUND

from . import felt as f
from . import palette as P
from .blocks import _marked
from .build import Toy

DEEP = 19.0        # px down the floor from a car's near side to its far one
BED = 8.0, 12.0    # the plank every car stands on: px up, from and to
GAP = 8.0
ENGINE = 100.0
# Track: how far from the rug's middle it reaches, and the pieces it is made of.
REACH, PIECE, TRACK = 352, 88, 29


def _wheel(t, x, y, r):
    up = r * 0.76
    t.use(P.coat(P.WHEEL)).disc(x, y, up, r, 3.0)
    t.use(P.coat("#6d7ba3")).disc(x, y + 0.3, up, r * 0.78, 2.6)
    t.use(P.maple(P.MAPLE_LIT)).disc(x, y + 0.7, up, r * 0.42, 2.4)
    t.use(P.brass()).disc(x, y + 1.0, up, r * 0.17, 2.4, 14)


def _bed(t, x0, x1, y):
    t.use(P.maple()).box(x0, x1, y - DEEP, y - 1.5, *BED, 0.015)
    for x in (x0 + 12, x1 - 12):
        t.use(P.coat(P.IRON)).rod([(x, y - DEEP, 5), (x, y - 1, 5)], 1.6, 8)
        _wheel(t, x, y, 7.6)


def _pin(t, x, y):
    """The magnet two cars meet by."""
    t.use(P.coat(P.IRON)).rod([(x - GAP / 2 - 2, y - DEEP / 2, 9.5), (x + GAP / 2 + 2, y - DEEP / 2, 9.5)], 1.7, 10)
    t.use(P.brass()).ball(x, y - DEEP / 2, 9.5, 3.0)


def _peg(t, x, y, up, r, cap):
    """A little peg person: a round head, a painted cap and two eyes."""
    t.use(P.coat("#f0cda6")).ball(x, y, up, r)
    t.use(P.paint(cap)).ball(x, y - 0.6, up + r * 0.55, r * 0.9, (1.05, 1.0, 0.6))
    t.use(P.coat("#3b2a22"))
    for side in (-1, 1):
        t.ball(x + side * r * 0.36, y + r * 0.56, up - r * 0.05, r * 0.16, n=2)


def engine(t, x0, y):
    """From its tender plate at x0 to its buffer at x0 + ENGINE."""
    back, mid, x1 = y - DEEP, y - DEEP / 2 - 0.5, x0 + ENGINE
    t.use(P.maple()).box(x0, x1 - 5, back, y - 1.5, *BED, 0.015)
    for x, r in ((x0 + 15, 9.6), (x0 + 41, 9.6), (x0 + 71, 7.0)):
        t.use(P.coat(P.IRON)).rod([(x, back, r * 0.76), (x, y - 1, r * 0.76)], 1.6, 8)
        _wheel(t, x, y, r)
    t.use(P.brass()).rod([(x0 + 15, y + 1.6, 6.4), (x0 + 41, y + 1.6, 6.4)], 1.3, 8)
    # The boiler, its brass bands, the smoke box and its lamp.
    t.use(P.paint(P.CORAL)).rod([(x0 + 34, mid, 20), (x0 + 74, mid, 20)], 11.2, 28)
    for x in (x0 + 44, x0 + 60):
        t.use(P.brass()).rod([(x - 1.2, mid, 20), (x + 1.2, mid, 20)], 11.7, 28)
    t.use(P.coat(P.WHEEL)).rod([(x0 + 73, mid, 20), (x0 + 88, mid, 20), (x0 + 89.5, mid, 20)], [12, 12, 10.4], 28)
    t.use(P.brass()).rod([(x0 + 89, mid + 2, 21), (x0 + 93, mid + 2, 21)], 3.6, 16)
    t.use(P.coat("#fff2cc", glow=0.15)).rod([(x0 + 92.6, mid + 2, 21), (x0 + 94, mid + 2, 21)], 2.7, 16)
    # Dome and chimney.
    t.use(P.brass()).turned([(5.2, 0), (5.0, 2.5), (3.4, 4.6), (0.6, 5.6)], x0 + 52, mid, 27.5)
    t.use(P.coat(P.WHEEL)).turned([(4.2, 0), (3.6, 4.5), (6.2, 8.4), (6.2, 10.4), (4.4, 10.4), (4.0, 8.4)], x0 + 80, mid, 28)
    # The cab, a window each way, its driver and a roof with round edges.
    t.use(P.paint(P.SKY)).box(x0 + 2, x0 + 33, back + 0.5, y - 2, BED[1], 32, 0.02)
    t.use(P.paint(P.SKY, True)).box(x0 + 9, x0 + 27, y - 3, y - 1.5, 18, 30, 0.01)
    t.use(P.coat("#fbe9c6")).box(x0 + 10.6, x0 + 25.4, y - 3, y - 1.2, 19.2, 28.8, 0.01)
    _peg(t, x0 + 18, y - 1.6, 23, 4.3, P.CORAL)
    t.use(P.paint(P.BUTTER)).box(x0 - 0.5, x0 + 36, back - 0.5, y - 0.2, 32, 35, 0.03)
    # The cow catcher and the buffer beam.
    t.use(P.paint(P.CORAL, True)).box(x1 - 9, x1 - 4, back, y - 1, BED[0] - 1, BED[1] + 1, 0.012)
    for k in range(5):
        at = back + 1 + k * (DEEP - 2) / 4
        t.use(P.paint(P.BUTTER)).rod([(x1 - 5, at, 8), (x1 - 1.4, at, 1.6)], 1.5, 8)
    t.use(P.paint(P.BUTTER, True)).rod([(x1 - 1.6, back + 0.5, 1.8), (x1 - 1.6, y - 1.2, 1.8)], 1.2, 8)


def balls(t, x0, x1, y):
    """An open wagon, heaped with painted balls."""
    _bed(t, x0, x1, y)
    top, back = 24, y - DEEP
    t.use(P.paint(P.SKY, True)).box(x0 + 4, x1 - 4, back + 2, y - 3, BED[1], top - 5, 0.01)
    t.use(P.paint(P.SKY))
    t.box(x0 + 1, x1 - 1, back, back + 2, BED[1], top, 0.012).box(x0 + 1, x0 + 4, back, y - 1.5, BED[1], top, 0.012).box(x1 - 4, x1 - 1, back, y - 1.5, BED[1], top, 0.012)
    for k in range(3):
        u = BED[1] + k * (top - BED[1]) / 3
        t.use(P.paint(P.SKY)).box(x0 + 1, x1 - 1, y - 3.5, y - 1.5, u + 0.2, u + (top - BED[1]) / 3 - 0.2, 0.014)
    t.use(P.coat(P.CREAM)).front("star", (x0 + x1) / 2, y - 0.9, (BED[1] + top) / 2, 5.2, 1.4)
    n = 7
    for row, (d, up) in enumerate(((0.72, 22.5), (0.34, 23.5))):
        for k in range(n - row):
            x = x0 + 10 + (k + row / 2) * (x1 - x0 - 20) / (n - 1)
            t.use(P.paint((k * 2 + row * 3) % 6)).ball(x, back + DEEP * d, up + (k % 2) * 1.4, 5.6)


def cubes(t, x0, x1, y):
    """A flat wagon with three blocks on it."""
    _bed(t, x0, x1, y)
    t.use(P.paint(P.MINT)).box(x0 + 1, x1 - 1, y - DEEP, y - 1.5, BED[1], 16, 0.014)
    wide = 18.5
    for k, (paint, mark) in enumerate(((P.BUTTER, "heart"), (P.CORAL, "star"), (P.LILAC, "moon"))):
        x = (x0 + x1) / 2 + (k - 1) * 22
        _marked(t, x - wide / 2, x + wide / 2, y - DEEP + 3.5, y - 3.5, 16, 30, paint, mark)


def coach(t, x0, x1, y):
    """A closed coach: three round windows, and who rides in it."""
    _bed(t, x0, x1, y)
    t.use(P.paint(P.BUTTER)).box(x0 + 2, x1 - 2, y - DEEP + 0.5, y - 2, BED[1], 29, 0.02)
    t.use(P.coat(P.CREAM)).box(x0 + 2, x1 - 2, y - 3, y - 1.5, BED[1] + 1.4, BED[1] + 2.8, 0.004)
    for k in range(3):
        x = (x0 + x1) / 2 + (k - 1) * 23
        t.use(P.paint(P.BUTTER, True)).disc(x, y - 1.6, 21, 8.0, 1.6)
        t.use(P.coat("#fbe9c6")).disc(x, y - 1.2, 21, 6.6, 1.6)
        _peg(t, x, y - 1.2, 20, 4.4, (P.CORAL, P.SKY, P.MINT)[k])
    t.use(P.paint(P.MINT)).box(x0, x1, y - DEEP - 0.5, y - 0.5, 29, 32, 0.03)
    t.use(P.paint(P.MINT, True)).box(x0 + 10, x1 - 10, y - DEEP + 5, y - 6, 31, 33.4, 0.02)


CARS = ((balls, cubes), (cubes, coach))


def train(name, foot, number):
    """The engine at the end it runs toward, its two cars behind."""
    x, y, w, h = foot
    t = Toy(name, None if number == 0 else x + w / 2)
    near, car = y + h - 1.4, (w - ENGINE - 2 * GAP) / 2
    for k, make in enumerate(CARS[number]):
        x0 = x + k * (car + GAP)
        make(t, x0, x0 + car, near)
        _pin(t, x0 + car + GAP / 2, near)
    engine(t, x + w - ENGINE, near)
    return t.stand()


def tracks(layout):
    """Flat track pieces of pale wood, joined by their knobs, two grooves for
    the wheels: under each train, its middle on the rug's own."""
    trains = [o for o in layout["cover"] if o["w"] > 200]
    for n, o in enumerate(trains):
        y, middle = o["y"] + o["h"] - 1.4 - DEEP / 2, o["x"] + o["w"] / 2
        t = Toy(f"track-{n}")
        count = round(2 * REACH / PIECE)
        for k in range(count):
            x0 = middle - REACH + k * PIECE
            t.use(P.maple(P.TRACK[k % 2], P.TRACK_DARK)).box(x0 + 0.7, x0 + PIECE - 0.7, y - TRACK / 2, y + TRACK / 2, 1, 5.2, 0.012)
            if k:
                # The knob of one piece in the next one's hollow.
                t.use(P.maple(P.MAPLE_DARK, "#7c5230")).top(f.oval(x0 + 7, y, 5.6, n=24), 4.9, 0.6, 0)
                t.use(P.maple(P.TRACK[1 - k % 2], P.TRACK_DARK)).top(f.oval(x0 + 7, y, 4.4, n=24), 5.0, 0.8, 0)
                t.box(x0 - 2, x0 + 5, y - 1.5, y + 1.5, 4, 5.8, 0.002)
            for side in (-1, 1):
                at = y + side * (DEEP / 2 - 1.2)
                t.use(P.maple(P.MAPLE_DARK, "#7c5230")).box(x0 + 0.7, x0 + PIECE - 0.7, at - 1.9, at + 1.9, 4, 5.45, 0.002)
        # A painted stop at each end, as flat as the track.
        for end in (-1, 1):
            a, b = sorted((middle + end * REACH, middle + end * (REACH + 7)))
            t.use(P.paint(P.CORAL)).box(a, b, y - TRACK / 2, y + TRACK / 2, 1, 6.4, 0.02)
        t.stand(GROUND)
