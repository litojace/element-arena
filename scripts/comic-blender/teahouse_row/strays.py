"""What Inkpurr's copies have moved in the row: a door up on a roof, a piece
of the maze in the street with another door against it, a house left open."""
import math

import trailkit  # noqa: F401
import kit
from gardens.masonry import wood
from gardens.props import screen
from gardens_wide.planting import MAZE_GREEN
from kinds import THING
from kit import Shape
from nature import hedge

from . import homes
from .views import PANEL, UNIT, across

OPEN = (1, 2)  # whose door is gone: the house, the bay
HEDGE = (1360, 1610, 712, 172)   # from, to, its foot's row, how tall
LEANS = (1440, 724, 84, 156)     # the door against it: across, its foot's row, wide, tall
ROOF_DOOR = (2, 0.17, 0.42, 104, 100)  # whose roof, how far right of its middle, how far up it, wide, tall


def door(name, wide, tall):
    """One of the row's sliding doors, its foot at the origin."""
    s = Shape(name, 3)
    s.use(wood(0)).box((0, 0, tall / 2), (wide + 0.04, 0.026, tall + 0.03), 0.004)
    screen(s, 0, -0.016, tall * 0.62, wide, tall * 0.70, False, 3)
    for i in range(3):
        s.use(wood(i % 2)).box((0, -0.018, tall * (0.045 + 0.075 * (i + 0.5))), (wide, 0.018, tall * 0.07), 0.002)
    return s.mesh()


def place():
    u0, u1, row, tall = HEDGE
    y = PANEL.away_at(row)
    k = y / PANEL.focal
    s = Shape("row-stray-hedge", 9)
    hedge(s, MAZE_GREEN, across(u0, y), across(u1, y), y, y + 0.42, tall * k)
    kit.stand(s.mesh(), (0, 0, 0.02), index=THING)
    unit, row, wide, tall = LEANS
    foot = PANEL.away_at(row)
    k = foot / PANEL.focal
    lean = math.atan2(y - foot - 0.03, tall * k)
    o = kit.stand(door("row-door-leaning", wide * k, tall * k), (across(unit, foot), foot, 0.03), index=THING)
    o.rotation_euler = (-lean, math.radians(-3), 0.03)
    on_the_roof()


def on_the_roof():
    """Lying on the tiles, as steep as they are."""
    i, right, up, wide, tall = ROOF_DOOR
    h = homes.HOUSES[i]
    run, rise = (homes.DEEP / 2 + 0.10) * homes.LARGE, h.roof * UNIT
    slope = math.atan2(rise, run)
    x = h.middle + right * h.wide * homes.LARGE
    front = homes.FRONT - 0.12 * homes.LARGE
    at = (x, front + run * up * 0.45 - 0.02, h.tall * UNIT + 0.08 + rise * up * 0.45 + 0.05)
    o = kit.stand(door("row-door-on-roof", wide * UNIT, tall * UNIT), at, index=THING)
    o.rotation_euler = (slope - math.pi / 2, 0, 0.0)
    o.rotation_mode = "XYZ"
    o.rotation_euler[1] = math.radians(9)
