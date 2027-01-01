"""The cabin: walls of round logs with chinking between them and the window's
opening, boards that run toward us over round cross logs, a plank floor."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, PAVING, THING
from kit import Shape
from mathutils import noise
from pictures import places
from room import FOOT_ROW, UNIT, WALL, across, up
from woodwork import NEAR, SIDE, plank_floor

from . import palette as P

PANE = places("cabin")["pane"]
CEILING_ROW, COURSE, COURSES = 60.0, 40.0, 10
ROUND = 21.5                               # a log's half width: it sinks a little into its neighbours
CORE = WALL + ROUND * UNIT                 # how far off its heart is: its front is the wall that things hang on
CEILING = up(CEILING_ROW)
CROSS_LOGS = ((8.75, 0.135), (6.75, 0.14), (5.15, 0.145))  # how far from us, how thick
FRONT = 3.6


def _log(s, x0, x1, row, seed):
    """Peeled by hand: nearly straight, nearly round."""
    xs = np.linspace(x0, x1, max(8, round((x1 - x0) / 0.12)))
    wander = lambda x, k: noise.noise((x * 0.55 + seed * 7.3, k, 0))
    line = [(x, CORE + 0.010 * wander(x, 3), up(row) + 0.010 * wander(x, 1)) for x in xs]
    s.tube(line, [ROUND * UNIT * (1 + 0.05 * wander(x * 1.7, 5)) for x in xs], 26)


def _knot(s, u, row, big):
    x, z = across(u), up(row)
    s.use(P.dark()).ball((x, WALL + 0.004, z), big * UNIT, (1.5, 0.22, 1), 3)
    s.use(P.log(3)).ball((x, WALL - 0.002, z), big * UNIT * 0.55, (1.5, 0.22, 1), 3)


def wall():
    s = Shape("logs", 3)
    rows = [CEILING_ROW + COURSE * (k + 0.5) for k in range(COURSES)]
    left, right = across(PANE["x0"] - 14), across(PANE["x1"] + 14)
    for k, row in enumerate(rows):
        s.use(P.log(k * 3 + k // 3))
        cut = PANE["y0"] - 20 < row < PANE["y1"] + 12
        for x0, x1 in (((-SIDE, left), (right, SIDE)) if cut else ((-SIDE, SIDE),)):
            _log(s, x0, x1, row, k)
    for u, k, big in ((-306, 3, 6), (-96, 1, 6.5), (74, 5, 5.5), (196, 2, 6), (232, 7, 6), (724, 6, 6), (846, 8, 5.5), (1196, 1, 6), (1244, 7, 6), (1420, 3, 6.5), (1560, 1, 6), (1880, 2, 6), (1846, 6, 5.5)):
        _knot(s, u, rows[k] + 3, big)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("chinking", 4).use(P.chinking())
    for k in range(COURSES + 1):
        row = CEILING_ROW + COURSE * k
        cut = PANE["y0"] - 4 < row < PANE["y1"] + 4
        for x0, x1 in (((-SIDE, left), (right, SIDE)) if cut else ((-SIDE, SIDE),)):
            xs = np.linspace(x0, x1, max(6, round((x1 - x0) / 0.10)))
            rim = lambda x, side: up(row) + side * (4.6 + 1.2 * noise.noise((x * 3, k * 5.0, side))) * UNIT
            s.sheet([[(x, WALL + 0.055, rim(x, side)) for x in xs] for side in (-1, 1)])
    s.use(P.dark())
    foot, head = up(470), up(40)
    for x0, x1, z0, z1 in ((-SIDE, left, foot, head), (right, SIDE, foot, head), (left, right, foot, up(PANE["y1"] + 8)), (left, right, up(PANE["y0"] - 8), head)):
        s.box(((x0 + x1) / 2, WALL + 0.34, (z0 + z1) / 2), (x1 - x0, 0.04, z1 - z0), 0)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def ceiling():
    """Boards laid over the cross logs, pegged to them."""
    s = Shape("roof-boards", 5)
    wide = 0.30
    for i in range(round(2 * SIDE / wide)):
        x = -SIDE + (i + 0.5) * wide
        s.use(P.roof_boards(int(s.rnd.random() * 3)))
        s.box((x, (WALL + FRONT) / 2, CEILING + 0.03 + 0.003 * (i % 2)), (wide - 0.012, WALL - FRONT + 0.3, 0.05), 0.010)
    s.use(P.soot()).box((0, (WALL + FRONT) / 2, CEILING + 0.09), (2 * SIDE, WALL - FRONT + 0.3, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND).name = "ceiling-boards"
    for k, (y, r) in enumerate(CROSS_LOGS):
        s = Shape(f"cross-log{k}", k).use(P.cross_log())
        xs = np.linspace(-SIDE, SIDE, 120)
        s.tube([(x, y, CEILING - r + 0.012 + 0.012 * noise.noise((x * 0.5, k * 9.0, 0))) for x in xs], [r * (1 + 0.05 * noise.noise((x * 0.9, k * 4.0, 2))) for x in xs], 32)
        s.use(P.dark())
        for i in range(-5, 6):
            s.ball((i * 1.95 + 0.6 * (k % 2), y - r * 0.80, CEILING - r * 1.25), 0.036, (1, 0.5, 1), 3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING).name = f"ceiling-log{k}"


def skirting():
    """A half log along the wall's foot."""
    s = Shape("skirting", 6).use(P.dark())
    xs = np.linspace(-SIDE, SIDE, 90)
    s.tube([(x, WALL - 0.055, 0.045) for x in xs], [0.060 * (1 + 0.05 * math.sin(x * 2.1)) for x in xs], 18)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    wall()
    skirting()
    ceiling()
    plank_floor(P.floor_boards(), hue_between())
    assert FOOT_ROW == CEILING_ROW + COURSE * COURSES, "the logs must end at the wall's foot"
    assert NEAR < FRONT


def hue_between():
    return kit.hue("#3a2317", worn=0, vary=0)
