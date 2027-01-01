"""The kitchen's cupboards: a door, and the row of them on the wall. The ones
under the counter (front.py) are made of the same doors."""
import courtkit  # noqa: F401

from . import palette as P
from .built import Built
from .pantry import plates

# The wall cupboards (drawn px up), how far they stand out (px of ground), and
# how wide one is: four from the window to each end of the court, so that a gap,
# not a knob, falls where two pictures meet. The window's gap lies between them,
# its middle the court's.
LOW, HIGH, OUT, WIDE = 150, 356, 44, 147.5
GAP = 590, 1010


def knob(s, x, y, up, r=3.4):
    s.use(P.brass()).orb(x, y + 1, up, r * 0.55, (1, 1.4, 1), 2)
    s.use(P.china()).orb(x, y + 2.6, up, r, (1, 0.8, 1), 3)


def door(s, x0, x1, y, low, high, rim=11.0):
    """A framed door whose panel lies a little back."""
    s.use(P.lacquer(0)).block(x0 + rim - 1, x1 - rim + 1, y - 3, y - 1.5, low + rim - 1, high - rim + 1, 0.004)
    s.use(P.lacquer(1))
    s.block(x0, x1, y - 3.5, y + 1, low, low + rim, 0.014)
    s.block(x0, x1, y - 3.5, y + 1, high - rim, high, 0.014)
    s.block(x0, x0 + rim, y - 3.5, y + 1, low + rim * 0.8, high - rim * 0.8, 0.014)
    s.block(x1 - rim, x1, y - 3.5, y + 1, low + rim * 0.8, high - rim * 0.8, 0.014)
    # A raised field in the middle of the panel.
    if high - low > 60:
        s.use(P.lacquer(1)).block(x0 + rim + 6, x1 - rim - 6, y - 2.6, y - 0.4, low + rim + 6, high - rim - 6, 0.014)


def display(s, x0, x1, y, low, high, seed):
    """A cupboard without doors: two shelves of china."""
    s.use(P.lacquer(1))
    for a, b in ((x0, x0 + 8), (x1 - 8, x1)):
        s.block(a, b, y - 3.5, y + 1, low, high, 0.014)
    for a, b in ((low, low + 8), (high - 8, high)):
        s.block(x0, x1, y - 3.5, y + 1, a, b, 0.014)
    s.use(P.plain("#dff0e6")).block(x0 + 6, x1 - 6, y - 32, y - 30, low + 4, high - 4, 0.002)
    for k in range(3):
        floor = low + 8 + k * (high - low - 16) / 3
        if k:
            s.use(P.lacquer(1)).block(x0 + 6, x1 - 6, y - 30, y - 1, floor - 5, floor, 0.006)
        plates(s, x0 + 12, x1 - 12, y - 15, floor, seed + k)


def row(x0, count, way, name):
    """`count` cupboards from x0 on, to the left (-1) or the right (1)."""
    for k in range(count):
        s = Built(f"{name}-{k}")
        a, b = sorted((x0 + way * WIDE * k, x0 + way * WIDE * (k + 1)))
        a, b = a + 1, b - 1
        shown = k % 4 == 1
        s.use(P.lacquer(2)).block(a, b, 8, OUT - 4 if not shown else 12, LOW, HIGH, 0.006)
        if shown:
            for q in (a, b - 4):
                s.use(P.lacquer(2)).block(q, q + 4, 8, OUT - 3, LOW, HIGH, 0.004)
            s.use(P.lacquer(2)).block(a, b, 8, OUT - 3, LOW, LOW + 5, 0.004)
            display(s, a + 1, b - 1, OUT, LOW + 2, HIGH - 2, k)
        else:
            door(s, a + 1, b - 1, OUT, LOW + 2, HIGH - 2)
            knob(s, (b - 9) if (k % 4 == 0) == (way < 0) else (a + 9), OUT, LOW + 24)
        # The rail under them, and the crown along their top.
        s.use(P.lacquer(0)).block(a - 1, b + 1, 10, OUT + 2, LOW - 7, LOW + 1, 0.012)
        s.use(P.lacquer(1)).block(a - 1, b + 1, 8, OUT + 7, HIGH, HIGH + 9, 0.02)
        s.done()


def stand():
    row(GAP[0], 10, -1, "west")
    row(GAP[1], 10, 1, "east")
