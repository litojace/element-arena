"""The room itself: glazed tiles with a gold stripe over darker ones, a
hung ceiling of white panels in a steel grid, an air duct, a tiled floor."""
import math

import comickit  # noqa: F401
import kit
from kinds import GROUND, PAVING, THING
from kit import Shape
from room import FOOT_ROW, UNIT, WALL, across, up
from woodwork import CEILING_FRONT, NEAR, SIDE, molding

from . import palette as P

CEILING_ROW = 70.0   # where the ceiling meets the wall
CEILING = up(CEILING_ROW)
STRIPE_ROW = 366.0   # the gold stripe; under it the tiles are darker
TILE = (80.0, 40.0)  # drawing units
PANEL = 0.62         # one ceiling panel
DUCT_AWAY, DUCT_ROUND = WALL - 0.55, 0.15


def _courses(s, foot, head, tone):
    """Running bond from row `head` down to row `foot`."""
    wide, tall = TILE
    n = round(SIDE / UNIT / wide) + 1
    row, k = foot, 0
    while row > head:
        high = min(tall, row - head)
        for i in range(-n, n + 1):
            u = 800 + (i + 0.5 * (k % 2)) * wide
            s.use(tone((i * 7 + k * 3) % 5 % 3))
            s.box((across(u), WALL + 0.012, up(row - high / 2)), (wide * UNIT - 0.014, 0.034, high * UNIT - 0.014), 0.007)
        row -= high
        k += 1


def wall():
    s = Shape("wall")
    s.use(P.grout()).box((0, WALL + 0.05, up((CEILING_ROW + FOOT_ROW) / 2)), (2 * SIDE, 0.08, (FOOT_ROW - CEILING_ROW + 20) * UNIT), 0.001)
    _courses(s, STRIPE_ROW - 8, CEILING_ROW - 6, P.tile)
    _courses(s, FOOT_ROW, STRIPE_ROW + 8, P.dark_tile)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    molding("stripe", P.gold(), STRIPE_ROW, [(0, -8), (4, -7), (5, -3), (5, 3), (4, 7), (0, 8)])
    molding("skirting", P.frame(), FOOT_ROW, [(7, -1), (7, 12), (4, 15), (0, 16)])


def ceiling():
    s = Shape("ceiling", 5)
    s.use(P.steel()).box((0, (WALL + CEILING_FRONT) / 2, CEILING + 0.035), (2 * SIDE, WALL - CEILING_FRONT + 0.2, 0.02), 0.001)
    n, rows = math.ceil(SIDE / PANEL), math.ceil((WALL - CEILING_FRONT) / PANEL)
    s.use(P.panel())
    for j in range(rows):
        for i in range(-n, n):
            s.box(((i + 0.5) * PANEL, WALL - (j + 0.5) * PANEL, CEILING + 0.018), (PANEL - 0.035, PANEL - 0.035, 0.02), 0.006)
    s.use(P.steel())  # the grid the panels lie in, a finger lower
    for i in range(-n, n + 1):
        s.box((i * PANEL, (WALL + CEILING_FRONT) / 2, CEILING + 0.004), (0.035, WALL - CEILING_FRONT, 0.016), 0.003)
    for j in range(rows + 1):
        s.box((0, WALL - j * PANEL, CEILING + 0.0035), (2 * SIDE, 0.035, 0.016), 0.003)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-panels"
    molding("cornice", P.steel(), CEILING_ROW, [(0, -7), (6, -6), (7, -1), (7, 3)])


def duct():
    """Round, in lengths with a flange between two, on straps from the ceiling."""
    s = Shape("duct", 6).use(P.steel())
    z = CEILING - DUCT_ROUND - 0.09
    s.tube([(-SIDE, DUCT_AWAY, z), (SIDE, DUCT_AWAY, z)], DUCT_ROUND, 40)
    for i in range(-7, 8):
        x = i * 1.45
        s.tube([(x - 0.022, DUCT_AWAY, z), (x + 0.022, DUCT_AWAY, z)], DUCT_ROUND + 0.016, 40)
        x += 0.72
        s.tube([(x - 0.012, DUCT_AWAY, z), (x + 0.012, DUCT_AWAY, z)], DUCT_ROUND + 0.006, 40)
        for y in (DUCT_AWAY - DUCT_ROUND, DUCT_AWAY + DUCT_ROUND):
            s.tube([(x, y, z), (x, y, CEILING)], 0.007, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).name = "ceiling-duct"


def floor_():
    """Square tiles, true to the room."""
    size = 0.62
    s = Shape("floor", 8)
    s.use(P.grout()).box((0, (WALL + NEAR) / 2, -0.03), (2 * SIDE, WALL - NEAR + 0.4, 0.02), 0.001)
    n = math.ceil(SIDE / size)
    for j in range(math.ceil((WALL - NEAR) / size)):
        for i in range(-n, n):
            s.use(P.floor_tile((i + j) % 2 + ((i * 5 + j * 3) % 7 == 0)))
            s.box(((i + 0.5) * size, WALL - (j + 0.5) * size, -0.01), (size - 0.016, size - 0.016, 0.02), 0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def build():
    for thing in (wall, ceiling, duct, floor_):
        thing()
