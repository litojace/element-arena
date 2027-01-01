"""Where the great gate stands, in the cast's units: read off the old picture
(scenery/paint/gate.ts), so its pieces keep their boxes in backdrops/gate.ts."""
from .views import PANEL

FOOT_ROW, TOP_ROW = 630, 117
WALL = PANEL.away_at(FOOT_ROW)                # how far away the wall stands
UNIT = PANEL.focal / WALL                     # the frame's units to one of ours, there


def across(unit):
    return (unit - 1800) / UNIT


def up(row):
    return PANEL.eye + (PANEL.horizon - row) / UNIT


TOP = up(TOP_ROW)
ARCH_X, HALF, SPRING = across(2160), 285 / UNIT, up(360)
BAND, DEEP = 0.32, 0.55                       # the arch's ring, and how thick the wall is
BOX = (1850, 2470, 54, 654)                   # the gate's pictures, in the frame
RING = (across(1447) * 8.3 / WALL, 8.3, 0.93, 1.75)  # the old stones: middle, half as wide, half as long
BUTTRESSES = tuple(across(1800 + (k - 0.5) * 3600) for k in (0.19, 0.315, 0.483, 0.717, 0.87))
