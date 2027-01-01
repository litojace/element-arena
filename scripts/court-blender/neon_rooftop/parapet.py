"""The roof's own edges: a brick parapet behind, under a steel coping with
lamps and plants on it; low rims at the sides and toward us; and the house's
front below, down to the street."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS

from . import palette as P
from .build import Built, at
from .roof import BACK, EDGE, FRONT, STREET

HIGH = 46              # how high the parapet stands (drawn px)
RIM = 9                # and the low rims
LEFT, RIGHT = -EDGE, 1600 + EDGE
FLOOR, PANE = 66, 88   # the house: from floor to floor, from window to window


def brick(dark=False):
    a, b = ("#6a4650", "#583a48") if dark else ("#8a5a5c", "#744a52")
    return kit.hue(a, second=b, blocks=(0.13, 0.062, "#3a2a3a", 0), grain=20, bump=0.3, worn=0.25, vary=0)


def back_wall():
    s = Built("parapet")
    s.use(brick()).block(LEFT, RIGHT, BACK - 16, BACK, -4, HIGH - 5, 0.004)
    # Piers, a course that stands proud, and the steel along the top.
    n = 9
    for i in range(n + 1):
        x = LEFT + 14 + (RIGHT - LEFT - 28) * i / n
        s.use(brick(True)).block(x - 12, x + 12, BACK - 18, BACK + 2.2, -4, HIGH - 4, 0.008)
        s.use(P.steel(1)).block(x - 15, x + 15, BACK - 21, BACK + 5, HIGH - 5, HIGH + 1, 0.012)
    s.use(brick(True)).block(LEFT, RIGHT, BACK - 10, BACK + 1.4, HIGH - 13, HIGH - 9, 0.006)
    s.use(P.plain("#5f6478", worn=0.2)).block(LEFT, RIGHT, BACK - 10, BACK + 1.6, -3, 5, 0.006)
    s.use(P.steel(0)).block(LEFT, RIGHT, BACK - 19, BACK + 3.2, HIGH - 5, HIGH, 0.010)
    # A pipe along the wall with its clips, and a hatch.
    s.use(P.copper(True)).rod([(LEFT, BACK + 3, 13), (RIGHT, BACK + 3, 13)], 1.7, 8)
    s.use(P.steel(2))
    for x in range(int(LEFT) + 50, int(RIGHT), 92):
        s.block(x - 2, x + 2, BACK, BACK + 5.4, 10.6, 15.6, 0.004)
    s.done()


def wall_lamps():
    """Caged bulbs between the piers."""
    n = 9
    for i in range(n):
        x = LEFT + 14 + (RIGHT - LEFT - 28) * (i + 0.5) / n
        s = Built(f"lamp-{i}")
        s.use(P.iron()).block(x - 5, x + 5, BACK, BACK + 3.5, 29, 33, 0.006)
        a, b, c = at(x, BACK + 4.5, 25)
        s.use(P.lit(P.AMBER, 2.6)).ball((a, b, c), 0.036, (1, 1, 1.1), 2)
        s.done()


def plants():
    """Boxes of green on the coping, some of it hanging down the brick."""
    roll = np.random.default_rng(5)
    leaf = [kit.hue(c, second=d, worn=0.1, vary=0) for c, d in (("#4f7d6e", "#3d6560"), ("#6b9a7c", "#4d7c6c"), ("#86b088", "#5f8d74"))]
    for x, wide in ((118, 62), (560, 46), (1086, 54), (1500, 66)):
        s = Built(f"box-{x}")
        s.use(kit.hue("#a9684f", second="#8a5244", worn=0.35, vary=0)).block(x, x + wide, BACK - 12, BACK + 2, HIGH, HIGH + 9, 0.01)
        s.done()
        g = Built(f"green-{x}")
        for _ in range(int(wide * 0.9)):
            u = float(roll.uniform(1, wide - 1))
            g.use(leaf[int(roll.integers(3))]).ball(at(x + u, BACK - 5 + float(roll.uniform(-6, 6)), HIGH + 10 + float(roll.uniform(0, 9))), float(roll.uniform(0.026, 0.05)), (1.2, 1, 0.8), 1, 0.4)
        for _ in range(4):
            u, long = float(roll.uniform(4, wide - 4)), float(roll.uniform(12, 32))
            for k in range(int(long / 3)):
                g.use(leaf[int(roll.integers(3))]).ball(at(x + u + 2.4 * math.sin(k * 1.1 + u), BACK + 4, HIGH + 8 - k * 3), float(roll.uniform(0.018, 0.034)), (1.2, 0.8, 1), 1, 0.3)
        g.done(GRASS)


def rims():
    s = Built("rims")
    for x0, x1 in ((LEFT, LEFT + 13), (RIGHT - 13, RIGHT)):
        s.use(brick(True)).block(x0 + 1, x1 - 1, BACK - 10, FRONT - 11, STREET, RIM - 3, 0.004)
        s.use(P.steel(1)).block(x0 - 2, x1 + 2, BACK - 10, FRONT - 12, RIM - 3, RIM, 0.012)
    s.use(brick()).block(LEFT, RIGHT, FRONT - 11, FRONT, STREET, RIM - 3, 0.004)
    s.use(P.steel(1)).block(LEFT - 2, RIGHT + 2, FRONT - 13, FRONT + 3, RIM - 3, RIM, 0.012)
    # A cornice, tooth by tooth.
    s.use(P.plain("#8d8696", second="#74708a", worn=0.4)).block(LEFT, RIGHT, FRONT - 2, FRONT + 5, -13, -7, 0.010)
    for x in range(int(LEFT) + 8, int(RIGHT), 15):
        s.block(x, x + 7, FRONT - 2, FRONT + 4, -18, -12, 0.006)
    s.done()


def pane(k):
    """One window with its frame, sill and what is behind it."""
    glows = (None, None, ("#ffc273", 0.62), ("#ffae6a", 0.52), ("#6fb4d8", 0.42))
    s = Built(f"pane-{k}")
    glass = P.lit(*glows[k]) if glows[k] else kit.hue("#38426a", second="#56649a", rough=0.2, worn=0, vary=0)
    s.use(glass).block(-17, 17, -1, 0.8, -40, 0, 0.002)
    s.use(P.plain("#cdbfb6", second="#a79aa0", worn=0.3))
    for x0, x1, low, high in ((-20, -16.5, -42, 2), (16.5, 20, -42, 2), (-1, 1, -40, 0), (-18, 18, -20.5, -18.5)):
        s.block(x0, x1, -1, 2.0, low, high, 0.004)
    s.block(-23, 23, -1, 3.4, 0, 5, 0.008).block(-23, 23, -1, 5.0, -46, -42, 0.008)
    if k in (2, 3):
        s.use(kit.hue("#e9d8c8", worn=0, vary=0))
        for side in (-1, 1):
            s.block(side * 13 - 3.4, side * 13 + 3.4, 0, 1.3, -39, -1, 0.002)
    if k == 1:
        # Somebody's own cooler, under the sash.
        s.use(P.steel(1)).block(-12, 12, 0, 9, -40, -24, 0.010)
        s.use(P.iron())
        for up in (-37, -33.5, -30, -26.5):
            s.block(-10, 10, 8, 9.6, up, up + 1.2, 0.002)
    if k == 4:
        s.use(kit.hue("#5f9079", worn=0.1, vary=0))
        for i in range(7):
            s.ball(at(-14 + i * 4.6, 4, -40 + 3 * (i % 2)), 0.036, (1.1, 0.8, 1), 1, 0.4)
    return s.mesh()


def house():
    """The front of the house, floor by floor, with a stair of iron on it."""
    made = [pane(k) for k in range(5)]
    roll = np.random.default_rng(12)
    for j in range(int(-STREET / FLOOR)):
        for i in range(int((RIGHT - LEFT) / PANE)):
            x = LEFT + 52 + i * PANE
            a, b, c = at(x, FRONT, -30 - j * FLOOR)
            kit.stand(made[int(roll.choice(5, p=(0.38, 0.12, 0.24, 0.14, 0.12)))], (a, b, c), index=3)
    s = Built("stair")
    s.use(P.iron())
    for x0 in (382, 1158):
        for j in range(5):
            up = -76 - j * FLOOR
            s.block(x0, x0 + 172, FRONT, FRONT + 26, up - 3, up, 0.004)
            for k in range(16):
                s.rod([(x0 + k * 172 / 15, FRONT + 25, up), (x0 + k * 172 / 15, FRONT + 25, up + 17)], 0.6, 5)
            s.rod([(x0, FRONT + 25, up + 17), (x0 + 172, FRONT + 25, up + 17)], 1.0, 6)
            way = 1 if j % 2 else -1
            for dy in (8, 18):
                s.rod([(x0 + 86 - way * 52, FRONT + dy, up), (x0 + 86 + way * 52, FRONT + dy, up - FLOOR + 3)], 1.2, 5)
    s.done()


def stand():
    back_wall()
    wall_lamps()
    plants()
    rims()
    house()
