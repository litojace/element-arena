"""What stands out of the clouds round the fifth zone's tower: the heads of other
towers, their walls going on down into the haze; open halls of columns, still
pools and cypresses stand on them."""
import math

import courtkit  # noqa: F401
import kit
import nature
from built import Built, at
from fogsea import lay
from kinds import THING

from spire.arcade import plain
from spire.banks import FOOT, LEVEL
from spire.flat import standing, standing_round, sun_line

from .looks import gold, water
from .palette import P

CYPRESS, CYPRESS_TIP = ("#3f6b4a", "#4d7d52", "#355c44"), "#86a968"
# Towers: x of the middle, y of the front, how wide and deep (px), how high the top
# stands (drawn px), and what it bears. Behind the platform, where the fight's
# title lies, there is only cloud.
TOWERS = (
    (-340, -12, 150, 110, -100, "hall"), (-880, 146, 190, 130, -100, "pool"), (-160, 500, 98, 74, -100, "trees"),
    (1822, -41, 146, 106, -100, "hall"), (2096, 351, 130, 96, -100, "pool"), (2490, 561, 176, 120, -100, "hall"),
    (-480, 388, 104, 78, -100, "trees"), (1750, 531, 84, 66, -100, "trees"), (2300, -5, 120, 90, -100, "trees"),
)
BAY, TIER = 27, 62         # from one window to the next, across and down (px)
# Nothing lies before a tower's wall: what one sees of it ends in the haze.
BANKS = ((-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15))
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


def stone(n=0):
    return plain((P.wall, P.wall_lit, P.cap)[n], (P.wall_dark, P.wall, P.wall_lit)[n])


def hall(s, x, front, wide, deep, up):
    """Six columns under a gable, open between them; a gold sun in the gable."""
    high = up + wide * 0.34
    s.use(plain(P.hollow, P.wall_dark)).block(x - wide * 0.42, x + wide * 0.42, front - deep, front - deep * 0.6, up, high, 0)
    for k in range(6):
        a = x - wide * 0.44 + wide * 0.88 * k / 5
        s.use(stone(1)).round(a, front - 6, [(4.3, up), (4.3, up + 1.4), (3.7, up + 1.8), (3.2, high - 3), (4.6, high - 1.8), (4.6, high)], n=14, close=False)
    s.use(stone(2)).block(x - wide * 0.5, x + wide * 0.5, front - deep, front, high, high + 6, 0.01)
    point = high + 6 + wide * 0.17
    for grow, look, near in ((0, 2, front), (4, 0, front + 0.8)):
        standing(s.use(stone(look)), [(x - wide * 0.5 + grow * 2.6, high + 6 + grow * 0.5), (x + wide * 0.5 - grow * 2.6, high + 6 + grow * 0.5), (x, point - grow)], near, front - deep)
    standing(s.use(gold()), sun_line(x, high + 6 + (point - high - 6) * 0.42, wide * 0.05), front + 1.6, front - 1)
    standing_round(s.use(stone(2)), x, high + 6 + (point - high - 6) * 0.42, wide * 0.022, front + 2, front - 1)


def window(x, low, high, half):
    """A tall window's outline, round at the top."""
    bow = [(x + half * math.cos(t), high - half + half * math.sin(t)) for t in (math.pi * n / 10 for n in range(11))]
    return [(x - half, low), (x + half, low), *bow]


def shaft(s, x, front, wide, deep, top):
    """A tower's square body: ribs up its face, tall windows between them in tiers,
    a gold band under its coping."""
    a, b = x - wide / 2, x + wide / 2
    s.use(stone(0)).block(a, b, front - deep, front, FOOT, top - 5, 0.01)
    bays = max(3, round(wide / BAY))
    for k in range(bays + 1):
        s.use(stone(1)).block(*(a + (b - a) * k / bays + side * 2.4 for side in (-1, 1)), front - 3, front + 2.4, FOOT, top - 8, 0.008)
    for tier in range(4):
        high = top - 20 - TIER * tier
        for k in range(bays):
            m = a + (b - a) * (k + 0.5) / bays
            standing(s.use(stone(2)), window(m, high - 32, high + 2, 6.2), front + 1.2, front - 2)
            standing(s.use(plain(P.hollow, P.wall_dark)), window(m, high - 30, high, 4.2), front + 1.8, front - 2)
        s.use(stone(2)).block(a - 2.6, b + 2.6, front - deep - 2, front + 3.4, high - 41, high - 37, 0.008)
    s.use(gold()).block(a - 0.6, b + 0.6, front - 2, front + 3, top - 11, top - 8, 0)
    # Its deck, and the coping round it, a hand higher.
    s.use(stone(0)).block(a, b, front - deep, front, top - 6, top, 0)
    s.use(stone(2))
    for x0, x1, back, near in ((a - 5, b + 5, front - 7, front + 5), (a - 5, b + 5, front - deep - 5, front - deep + 5), (a - 5, a + 5, front - deep + 5, front - 7), (b - 5, b + 5, front - deep + 5, front - 7)):
        s.block(x0, x1, back, near, top - 6, top + 4, 0.012)


def pool(s, x, front, wide, deep, up):
    """A still basin in a pale rim."""
    s.use(stone(2)).block(x - wide / 2, x + wide / 2, front - deep, front, up - 1, up + 4, 0.01)
    s.use(water()).block(x - wide / 2 + 5, x + wide / 2 - 5, front - deep + 5, front - 5, up, up + 4.6, 0)


def towers():
    trees = [nature.pine(60 + n, CYPRESS, "#6b5138", CYPRESS_TIP, tiers=12) for n in range(2)]
    for k, (x, y, w, d, top, bears) in enumerate(TOWERS):
        s = Built(f"tower-{k}")
        shaft(s, x, y, w, d, top)
        if bears == "hall":
            hall(s, x, y - 8, w * 0.80, d * 0.5, top)
        if bears == "pool":
            pool(s, x, y - 10, w - 24, d * 0.62, top)
        if bears != "hall":
            for side in (-1, 1):
                across, back = x + side * w * (0.40 if bears == "pool" else 0.24), y - d * (0.84 if bears == "pool" else 0.5)
                s.use(stone(1)).block(across - 8, across + 8, back - 6, back + 6, top - 1, top + 6, 0.01)   # a tub for its roots
                kit.stand(trees[(k + (side > 0)) % 2], at(across, back, top + 5), (0.19, 0.19, 0.30 + 0.04 * ((k + side) % 2)), k + side, index=THING)
        s.done()


def stand():
    towers()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.72, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
