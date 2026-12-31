"""Inside the Raid Coliseum, by the long plain north wall Cragmuff braced
against: single stones, seats climbing over it to an open sky, and what the
fight knocked over on the sand."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from vale import palette as P
from vale import props

from standing import Place, lay_ground, pebbles
from stonework import column, coping, courses, mortar, trim

from .ground import FOREGROUND, GROUND
from .plan import DEEP, ROWS, TOP, WORDS, bend, seat
from .views import PANEL

WEST, EAST = -11.6, 11.6
AISLES = tuple(np.linspace(-9.6, 9.6, 7) + 0.35)  # the stairs up between the seats
SPAN = np.linspace(WEST, EAST, 60)


def backing(s, z0, z1, back):
    """What shows between a wall's stones."""
    s.use(mortar()).sheet([[(x, bend(x) + back, z) for x in SPAN] for z in (z0, z1)], smooth=False)


def wall():
    s = kit.Shape("north-wall", 21)
    backing(s, 0.0, TOP, 0.0)
    courses(s, WEST, EAST, -0.02, TOP - 0.06, bend, block=(0.56, 0.255), old=lambda x, z: 0.15 + 0.4 * max(0.0, 1 - z / 0.6))
    coping(s, WEST, EAST, TOP - 0.06, bend, tall=0.15, out=0.09, long=1.05, deep=0.55)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def seats():
    s = kit.Shape("seats", 40)
    low = TOP - 0.06
    for row in range(ROWS):
        back, top = seat(row)
        at = lambda x, b=back: bend(x) + b
        rim = row == ROWS - 1
        backing(s, low, top, back)
        courses(s, WEST, EAST, low, top - 0.075, at, block=(0.62, 0.30), old=lambda x, z: 0.3, deep=0.2)
        coping(s, WEST, EAST, top - 0.075, at, tall=0.075, out=0.05, long=0.9, deep=DEEP + 0.1)
        if rim:  # a parapet round the top
            backing(s, top, top + 0.17, back + 0.34)
            courses(s, WEST, EAST, top, top + 0.13, lambda x: at(x) + 0.34, block=(0.5, 0.13), old=lambda x, z: 0.3)
            coping(s, WEST, EAST, top + 0.13, lambda x: at(x) + 0.34, tall=0.07, out=0.06, deep=0.4)
        s.use(trim())
        for x in AISLES:  # two steps to a row
            turn = math.atan2(bend(x + 0.1) - bend(x - 0.1), 0.2)
            high = (top - low) / 2
            s.box((x, at(x) - 0.10, low + high / 2), (0.46, 0.22, high), 0.012, (0, 0, turn))
            s.box((x, at(x) - 0.02, low + high), (0.46, 0.16, high * 2 + 0.02), 0.012, (0, 0, turn))
        low = top
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def flags():
    """Pennants on the rim, all blown one way, clear of a caption's words."""
    s = kit.Shape("rim-flags", 3)
    back, top = seat(ROWS - 1)
    for i, x in enumerate((-8.6, -6.3, -WORDS - 0.6, WORDS, 6.0, 8.3)):
        y, z0 = bend(x) + back + 0.42, top + 0.18
        s.use(props.wood(2)).tube([(x, y, z0), (x, y, z0 + 0.62)], 0.020, 7)
        s.use(kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((x, y, z0 + 0.64), 0.036, n=2)
        us = [k / 8 for k in range(9)]
        line = lambda v: [(x + 0.015 + 0.50 * u, y - 0.045 * math.sin(u * 6 + i), z0 + 0.59 - 0.04 * u - (0.26 * v if u < 1 else 0.13) * (1 - 0.45 * u) - 0.016 * math.sin(u * 6 + i)) for u in us]
        s.use(props.cloth((P.GOLD_CLOTH, P.BLUE_CLOTH)[i % 2])).sheet([line(1), line(0.5), line(0)])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stump(seed):
    s = kit.Shape("stump", seed)
    props.pillar(s, 0.80 + 0.45 * seed, broken=True)
    for x, y, r in ((0.40, -0.16, 0.085), (-0.38, -0.10, 0.06), (0.33, -0.34, 0.05)):
        s.use(props.stone(seed)).ball((x, y, 0.02), r, (1.3, 1, 0.8), 2, 0.5)
    return s.mesh()


def ruins(p):
    """Where the floor in backdrops/arena.ts says each one's foot is."""
    away = PANEL.away_at
    p.stand(column, 1, 720, away(716), 0.68, 0.1)
    p.stand(stump, 0, 1026, away(690), 0.74, 0.5)
    p.stand(props.drum, 1, 2646, away(706), 1.30, 0.25)
    p.stand(stump, 1, 2880, away(724), 0.70, 0.9)
    # None lower than where the cast stands, for it is drawn over them.
    for i, (u, row, k) in enumerate(((560, 698, 0.24), (2484, 700, 0.2), (2230, 694, 0.26), (3190, 698, 0.4), (330, 690, 0.42), (3420, 700, 0.3))):
        p.stand(props.rock, i % 5 + 1, u, away(row), k, i * 0.9)


def grit(many=520):
    r = np.random.default_rng(39)
    for _ in range(many):
        yield float(r.uniform(-80, 3680)), float(r.uniform(4.9, 14.4))


def build(camera):
    p = Place(PANEL, GROUND)
    lay_ground(camera, FOREGROUND, GROUND)
    wall()
    seats()
    flags()
    ruins(p)
    pebbles(p, grit())
    return camera


