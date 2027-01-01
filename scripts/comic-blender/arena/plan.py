"""The bowl's own measures, for everyone who builds in it: the wall round the
sand, four rows of seats climbing behind it, its rim against the sky. Heights
are read off the old picture (scenery/paint/arena-plan.ts)."""
from .views import PANEL

FOOT_ROW, TOP_ROW, RIM_ROW = 630, 333, 225
WALL = PANEL.away_at(FOOT_ROW)
ROWS, DEEP, FIRST = 4, 0.62, 0.42   # how many rows, how deep each is, how thick the wall's top


# A caption's words run across the sky, over the middle: nothing that sticks up
# past the crowd's heads stands within this far of it (the longest line, Spanish on a small phone).
WORDS = 5.3


def up(row, away):
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def bend(x):
    """The wall curves round the sand: nearer to us at both sides."""
    return WALL - 0.0095 * x * x


TOP = up(TOP_ROW, WALL)


def seat(row):
    """How far behind the wall's face a row of seats starts, and how high its
    top is."""
    back = FIRST + row * DEEP
    show = TOP_ROW - 28 - (TOP_ROW - 28 - RIM_ROW) * row / (ROWS - 1)
    return back, up(show, WALL + back)


# The sun comes in over the open side, so that all of the wall is lit.
WAY = (0.56, 0.50, -0.66)
