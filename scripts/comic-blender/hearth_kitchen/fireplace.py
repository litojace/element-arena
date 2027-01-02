"""The great hearth: a breast of stone out from the wall, its mantel, the soup
pot on its iron arm over logs nobody has lit."""
import math

import trailkit  # noqa: F401
import kit
from hearth_town import stuff
from hearth_town.masonry import opening, reveal, ring, rubble
from kinds import THING
from kit import Shape, hue

from .views import AWAY, CEILING, MADE, UNIT, spot, to, up

MIDDLE, HALF = 1270, 280           # across, half its width
FRONT = AWAY - 1.25                # how near us its face stands
MOUTH, HIGH = 0.80, 1.42           # half the opening, how tall
SHELF = 1.62
STONE_ROW = 672                    # the hearthstone's near edge


def breast():
    x, k = to(MIDDLE) * FRONT / AWAY, MADE
    half = HALF * FRONT / 2900
    s = Shape("kitchen-hearth", 7)
    top = up(CEILING - 40) / k
    narrow = lambda z: half / k * (1 if z < SHELF / k else max(0.70, 1 - 0.55 * (z - SHELF / k) / (top - SHELF / k)))
    rubble(s, lambda z: (-narrow(z), narrow(z)), 0.03, top, 0.092, 0.175, [opening(0, 0.03, MOUTH / k, HIGH / k)])
    ring(s, 0, 0.03, MOUTH / k, HIGH / k, 0.075, 11, 0.05)
    deep = (AWAY - FRONT) / k
    reveal(s, 0, 0.03, MOUTH / k, HIGH / k, deep - 0.02, stuff.dark())
    s.use(stuff.dark()).box((0, deep - 0.015, HIGH / k / 2), (2.1 * MOUTH / k, 0.02, 1.1 * HIGH / k), 0.001)
    for side in (-1, 1):               # its two sides, back to the wall
        s.move((side * half / k, 0 if side > 0 else deep, 0), (0, 0, side * math.pi / 2))
        rubble(s, lambda z: (0, deep), 0.03, SHELF / k, 0.092, 0.175)
        s.move()
    s.use(stuff.mortar()).box((0, deep / 2 + 0.05, (HIGH / k + 0.1 + top) / 2), (2 * narrow(top), deep - 0.02, top - HIGH / k - 0.1), 0.002)
    s.use(stuff.wood("#9a6a45")).box((0, -0.03, SHELF / k), (2 * half / k + 0.10, 0.30, 0.075), 0.016)
    s.use(stuff.dressed()[1])
    near = spot(0, STONE_ROW)[1]
    s.box((0, (near - FRONT) / 2 / k + 0.2, 0.012), (2 * half / k + 0.10, (FRONT - near) / k + 0.4, 0.05), 0.014)
    kit.stand(s.mesh(), (x, FRONT, 0), k, index=THING)
    return x, FRONT


def pot(x, y):
    """The pot, its bail, the arm it hangs from, pivoted on the left."""
    s = Shape("soup-pot", 3)
    iron = hue("#3d3648", second="#5d5468", rough=0.5, mottle=0.2, worn=0.5, vary=0)
    pale = hue("#a08a92", second="#c4aea8", rough=0.45, mottle=0.1, worn=0.6, vary=0)   # (its rim, where hands and ladles rub it)
    r, z = 0.40, 0.42
    s.use(iron).lathe([(0.0, 0), (0.62 * r, 0.02), (0.95 * r, 0.16), (r, 0.30), (0.93 * r, 0.44), (0.90 * r, 0.50)], 40, (x, y, z), close=False)
    s.use(pale).lathe([(0.90 * r, 0.495), (1.0 * r, 0.52), (1.0 * r, 0.56), (0.86 * r, 0.56), (0.84 * r, 0.50)], 40, (x, y, z), close=False)
    s.use(hue("#d9763c", second="#eb9a52", rough=0.35, mottle=0.25, worn=0, vary=0)).lathe([(0, 0.505), (0.86 * r, 0.505)], 40, (x, y, z), close=False)
    for q in ((-0.12, -0.10), (0.10, -0.16), (0.18, 0.05), (-0.05, 0.12)):
        s.use(hue("#f0b45a", second="#e08a3c", worn=0, vary=0)).ball((x + q[0], y + q[1], z + 0.505), 0.035, (1, 1, 0.5), 1)
    s.use(pale)
    bail = [(x + 0.92 * r * math.cos(a), y, z + 0.52 + 0.24 * math.sin(a)) for a in [math.pi * i / 16 for i in range(17)]]
    s.tube(bail, 0.013, 8)
    for side in (-1, 1):
        s.ball((x + side * 0.93 * r, y, z + 0.52), 0.032, n=2)
    s.use(iron)
    beam = z + 0.52 + 0.24 + 0.10
    s.tube([(x, y, z + 0.76), (x, y, beam)], 0.012, 7)
    post = x - MOUTH + 0.10
    s.tube([(post, y, 0.03), (post, y, beam + 0.05)], 0.024, 9)
    s.tube([(post, y, beam), (x + 0.12, y, beam)], 0.018, 8)
    s.tube([(post, y, beam - 0.26), (post + 0.26, y, beam)], 0.013, 7)
    for i in range(3):                  # its feet
        a = math.tau * i / 3 + 0.4
        s.tube([(x + 0.5 * r * math.cos(a), y + 0.5 * r * math.sin(a), z + 0.05), (x + 0.62 * r * math.cos(a), y + 0.62 * r * math.sin(a), z - 0.06)], 0.028, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def logs(x, y):
    s = Shape("hearth-logs", 5)
    ends = hue("#d9ab72", second="#b98650", mottle=0.3, grain=30, worn=0, vary=0)
    bark = stuff.wood("#6e4a34")
    for row, n in ((0, 5), (1, 4)):
        for i in range(n):
            at = (x + (i - (n - 1) / 2) * 0.165, 0.10 + row * 0.14)
            r = s.rnd.uniform(0.070, 0.080)
            s.use(bark).tube([(at[0], y - 0.22, at[1]), (at[0], y + 0.24, at[1])], r, 14)
            s.use(ends).ball((at[0], y - 0.22, at[1]), r * 0.80, (1, 0.12, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    x, front = breast()
    y = front + 0.42
    pot(x, y)
    logs(x, y)
