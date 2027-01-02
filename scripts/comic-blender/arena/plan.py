"""The bowl's own measures, for everyone who builds in it: the wall round the
sand, three rows of seats climbing behind it, what is left of its arches
against the sky. Heights are read off the old picture
(scenery/paint/arena-plan.ts)."""
from .views import PANEL

FOOT_ROW, TOP_ROW, RIM_ROW = 630, 333, 225
WALL = PANEL.away_at(FOOT_ROW)
ROWS, DEEP, FIRST = 3, 0.80, 0.50   # how many rows, how deep each is, how thick the wall's top


# A caption's words run across the sky, over the middle: nothing that sticks up
# past the crowd's heads stands within this far of it (the longest line, Spanish on a small phone).
WORDS = 5.3


def up(row, away):
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def bend(x):
    """The wall curves round the sand: nearer to us at both sides."""
    return WALL - 0.0095 * x * x


TOP = up(TOP_ROW, WALL)


# Stairs climb between the blocks of seats; the gate stands in the middle.
AISLES = (-9.1, -6.1, -3.1, 3.1, 6.1, 9.1)
# Seats that have fallen out of a row: from where to where.
GONE = ((-8.5, -7.5), (4.9, 5.6)), ((-10.6, -9.5), (1.5, 2.3), (7.2, 8.6)), ((-8.3, -6.6), (-2.3, -1.2), (4.2, 5.7), (8.3, 10.8))


def seated(row, x, room=0.0):
    """Whether a row still has its seat here, `room` to each side."""
    return not any(a - room < x < b + room for a, b in GONE[row])


def seat(row):
    """How far behind the wall's face a row of seats starts, and how high its
    top is."""
    back = FIRST + row * DEEP
    show = TOP_ROW - 28 - (TOP_ROW - 28 - RIM_ROW) * row / (ROWS - 1)
    return back, up(show, WALL + back)


# The sun comes in over the open side, so that all of the wall is lit.
WAY = (0.56, 0.50, -0.66)
