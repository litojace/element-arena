"""Hearthhollow on the mount's shelves: nine cold houses, no two one shape, its
chestnuts, candles along every rim, and the Wish Wall hung with its lanterns."""
import random

import trailkit  # noqa: F401
import kit
from hearth_town import festival, houses, wax
from hearth_town.houses import House
from kinds import THING
from kit import Shape, hue
from peaks.props import chestnut_tree
from peaks.steps import basalt as sides
from peaks.steps import caps
from rocks import columns

from .shelves import SHELVES
from .views import PANEL, across, high

OAK, PINE, ROSE, DUSKY = "#8a5a3c", "#5f7f6c", "#a8463c", "#5c6488"
# (the shelf it stands on, how far in from its edge), the house.
HOUSES = ((0, 1.9, House(900, 0, 150, "honey", DUSKY, False, 6)), (0, 1.7, House(1130, 0, 140, "rust", PINE, True, 7)), (0, 1.8, House(1374, 0, 158, "plum", ROSE, False, 8)),
          (0, 1.8, House(1880, 0, 146, "slate", OAK, True, 9)), (1, 1.2, House(1120, 0, 112, "slate", ROSE, True, 13)), (1, 1.3, House(1320, 0, 122, "rust", PINE, False, 4)),
          (1, 1.2, House(1545, 0, 108, "honey", OAK, True, 5)), (2, 0.9, House(1462, 0, 88, "plum", OAK, False, 10)), (2, 0.9, House(1640, 0, 82, "rust", DUSKY, True, 2)))
TREES = ((1262, 1.6, 128, 1), (1352, 2.2, 146, 2), (1205, 2.0, 104, 3))                        # on the third shelf
CANDLES = ((4, 1790, 52, 31), (4, 2390, 66, 32), (3, 1700, 80, 33), (3, 2590, 88, 34), (2, 2010, 92, 35), (2, 2160, 58, 36), (2, 2640, 72, 37),
           (1, 1990, 120, 38), (1, 2440, 84, 39), (1, 2980, 116, 40), (0, 2110, 88, 41), (0, 2470, 146, 42), (0, 2900, 92, 43), (0, 720, 104, 44))
WALL = dict(west=2540, east=2850, away=19.6, row=472)   # the Wish Wall, on the second shelf
RIM = 0.45


def put_houses():
    for shelf, back, h in HOUSES:
        q = SHELVES[shelf]
        houses.stand(h, PANEL, away=q.away + back, foot=q.high - 0.02)


def trees():
    q = SHELVES[2]
    for unit, back, tall, seed in TREES:
        away = q.away + back
        kit.stand(chestnut_tree(seed), (across(unit, away), away, q.high - 0.10), tall * away / PANEL.focal / 1.42, 0.9 * seed, THING)


def candles():
    for shelf, unit, tall, seed in CANDLES:
        q = SHELVES[shelf]
        away = q.away + RIM
        wax.group(across(unit, away), away, tall * away / PANEL.focal, seed, z=q.high)


def wish_wall():
    away, foot = WALL["away"], SHELVES[1].high
    x0, x1, top = across(WALL["west"], away), across(WALL["east"], away), high(WALL["row"], away)
    side = lambda x: abs(2 * (x - x0) / (x1 - x0) - 1)
    columns("wish-wall-far", lambda x, y: top - 0.20 * side(x) ** 4, (x0, x1, away, away + 1.2), sides(), caps(), 0.085, 51, foot=foot - 0.2)
    k, r = away / PANEL.focal, random.Random(52)
    papers = [festival.paper(i, shades=("#f6e6bf", "#f0bd7c", "#eaa392"))[0] for i in range(6)]
    s = Shape("wish-cords-far", 53).use(hue("#8e3a30", second="#b8604a", worn=0, vary=0))
    for row in range(3):
        z = top - (26 + 27 * row) * k
        for a, b in ((x0 + 0.10, (x0 + x1) / 2), ((x0 + x1) / 2, x1 - 0.10)):
            p, q = (a, away - 0.13, z), (b, away - 0.13, z + r.uniform(-0.02, 0.02))
            s.tube([festival.hung(p, q, 7 * k, i / 12) for i in range(13)], 0.007, 5)
            for i in range(5):
                x, y, hook = festival.hung(p, q, 7 * k, (i + 0.5 + r.uniform(-0.12, 0.12)) / 5)
                kit.stand(papers[r.randrange(6)], (x, y - 0.05, hook), 24 * k * r.uniform(0.9, 1.15), r.uniform(0, 6), THING)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    put_houses()
    trees()
    candles()
    wish_wall()
