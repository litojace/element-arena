"""What stands out of the clouds round the fifth zone's tower: the temple's other
terraces, step over step, with gardens, still pools and open halls of columns."""
import courtkit  # noqa: F401
import kit
import nature
from built import Built, at
from fogsea import lay
from kinds import THING

from spire.arcade import plain
from spire.banks import FOOT, LEVEL, heaped
from spire.flat import standing, standing_round, sun_line

from .looks import gold, water
from .palette import P

HEDGE = "#4f7d4c", "#6a9a58", "#3e6845"
CYPRESS, CYPRESS_TIP = ("#3f6b4a", "#4d7d52", "#355c44"), "#86a968"
# Terraces: x of the middle, y of the front, how wide and deep (px), how high the
# lowest stands (drawn px), how many, and what the top one bears. Behind the
# platform, where the fight's title lies, there is only cloud.
TERRACES = (
    (-340, 20, 230, 150, -220, 3, "hall"), (-880, 190, 300, 170, -218, 3, "pool"), (-160, 440, 132, 90, -221, 2, "trees"),
    (1822, -14, 220, 140, -220, 3, "hall"), (2096, 300, 190, 120, -220, 2, "pool"), (2490, 600, 280, 160, -218, 3, "hall"),
    (-480, 330, 150, 96, -221, 2, "trees"), (1750, 468, 104, 74, -221, 2, "trees"), (2300, -60, 170, 110, -221, 2, "trees"),
)
RISE, STEP_IN = 40, 0.13    # a terrace's height, and how far the next stands in (of its width)
# A terrace's front is one straight wall: the lump before its middle stands as high
# as those at its ends, or what shows between them hangs there like a wedge.
BEFORE_A_WALL = (0.04, 0.42, 1.15, 0.52, 20), (-0.50, 0.36, 0.42, 0.34, 32), (-0.06, 0.46, 0.50, 0.30, 41), (0.42, 0.38, 0.46, 0.34, 30)
BANKS = (
    *(puff for x, y, w, *_ in TERRACES for puff in heaped(x, y, w, BEFORE_A_WALL)),
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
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


def terraces():
    bushes = [nature.bush(30 + n, HEDGE) for n in range(3)]
    trees = [nature.pine(60 + n, CYPRESS, "#6b5138", CYPRESS_TIP, tiers=12) for n in range(2)]
    for k, (x, y, w, d, low, many, top) in enumerate(TERRACES):
        s = Built(f"terrace-{k}")
        for n in range(many):
            a, b = x - w / 2 + w * STEP_IN * n, x + w / 2 - w * STEP_IN * n
            front, up = y - d * 0.24 * n, low + RISE * n
            s.use(stone(0)).block(a, b, y - d, front, FOOT if n == 0 else up - RISE - 4, up - 3, 0.01)   # its top lies under the coping's
            s.use(stone(2)).block(a - 2.5, b + 2.5, y - d - 2, front + 2.5, up - 6, up, 0.012)
            s.use(gold()).block(a + 0.4, b - 0.4, front - 2, front + 0.9, up - 11, up - 8.6, 0)
            last = n == many - 1
            if not last:
                # A bed of green along the step, before the next terrace's face.
                for e in range(max(3, round((b - a) / 26))):
                    u = (e + 0.5) / max(3, round((b - a) / 26))
                    kit.stand(bushes[(e + n + k) % 3], at(a + (b - a) * u, front - d * 0.10, up - 2), 0.46 + 0.10 * ((e * 7 + k) % 3), e * 1.7, index=THING)
            elif top == "hall":
                hall(s, x, front - 10, (b - a) * 0.84, d * 0.3, up)
            elif top == "pool":
                s.use(stone(2)).block(a + 10, b - 10, y - d + 8, front - 8, up - 1, up + 4, 0.01)
                s.use(water()).block(a + 15, b - 15, y - d + 13, front - 13, up, up + 4.6, 0)
            if last and top != "hall":
                for side in (-1, 1):
                    kit.stand(trees[(k + (side > 0)) % 2], at((a + b) / 2 + side * (b - a) * (0.44 if top == "pool" else 0.22), y - d * 0.72, up), (0.20, 0.20, 0.34 + 0.04 * ((k + side) % 2)), k + side, index=THING)
        s.done()


def stand():
    terraces()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.72, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
