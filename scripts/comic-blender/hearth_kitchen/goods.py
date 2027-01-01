"""What the kitchen keeps: jars and bowls on their shelves and the mantel,
strings of onions and garlic, crates, and the counter with its five teapots."""
import math

import trailkit  # noqa: F401
import kit
from hearth_town import stuff
from kinds import LITTLE, THING
from kit import Shape, hue
from things import crate

from . import fireplace
from .views import AWAY, UNIT, spot, to, up

GRAY, BLUE, RED, GOLD, CREAM = "#a59aa6", "#5a6da0", "#b9493c", "#d6a244", "#cfc2b6"
# A shelf: its middle, half its width, its row; then what stands on it, from
# the left: J a tall jar, j a short one, b a pile of bowls; and their colors.
SHELVES = (
    (435, 155, 302, "JbJJ", (GRAY, GOLD, CREAM, RED)), (440, 150, 448, "bjbJ", (RED, BLUE, GOLD, RED)),
    (1722, 122, 262, "jjJ", (GRAY, BLUE, CREAM)), (1722, 122, 402, "bbj", (RED, RED, CREAM)),
    (2252, 84, 318, "bJ", (BLUE, BLUE)), (3050, 190, 330, "bbbjJ", (GOLD, GOLD, GOLD, RED, GRAY)))
MANTEL = (("j", 1035, BLUE), ("j", 1100, CREAM), ("J", 1415, RED), ("j", 1492, GRAY))
STRINGS = ((900, 70, 130, "#d98a35"), (1640, 78, 112, "#d98a35"), (2392, 72, 124, "#e4dccb"), (2850, 80, 110, "#e4dccb"))
CRATES = ((330, 682, 0.70, 0.0, 11), (520, 678, 0.56, 0.0, 12), (355, 682, 0.52, 0.70, 13), (2970, 682, 0.70, 0.0, 14), (3160, 678, 0.56, 0.0, 15), (3000, 682, 0.52, 0.70, 16))
COUNTER = (1590, 2305, 706, 1.30, 0.40)          # from, to, its foot's row, how deep, how tall
TEAPOTS = ("#5878ac", "#b84238", "#dca63c", "#4f9c8c", "#7c4f86")


def glazed(colour):
    return hue(colour, second=colour, rough=0.45, mottle=0.05, worn=0, vary=0)


def jar(s, x, y, z, r, tall, colour):
    """A stoneware jar, a cloth tied over its mouth."""
    s.use(glazed(colour)).lathe([(r * 0.80, 0), (r * 0.98, tall * 0.08), (r, tall * 0.62), (r * 0.80, tall * 0.80), (r * 0.78, tall * 0.86)], 22, (x, y, z))
    s.use(hue("#efe3cc", second="#d8c4a4", mottle=0.2, worn=0.1, vary=0)).lathe([(r * 0.98, tall * 0.80), (r * 0.86, tall * 0.87), (r * 0.88, tall * 0.96), (r * 0.5, tall)], 22, (x, y, z), wobble=0.05)
    s.use(hue("#a8683c", worn=0, vary=0)).tube([(x + r * 0.85 * math.cos(a), y + r * 0.85 * math.sin(a), z + tall * 0.86) for a in [math.tau * i / 18 for i in range(19)]], r * 0.055, 5)


def bowls(s, x, y, z, r, colour, many=3):
    s.use(glazed(colour))
    for i in range(many):
        h = z + i * r * 0.36
        s.lathe([(r * 0.42, 0), (r * 0.45, r * 0.08), (r * 0.86, r * 0.34), (r, r * 0.58), (r * 0.95, r * 0.60), (r * 0.80, r * 0.36), (r * 0.1, r * 0.14)], 24, (x + s.rnd.uniform(-0.006, 0.006), y, h), close=False)


def on_a_shelf(s, kind, x, y, z, colour):
    if kind == "b":
        bowls(s, x, y, z, 0.115, colour)
    else:
        jar(s, x, y, z, 0.10, 0.30 if kind == "J" else 0.22, colour)


def shelves(s):
    y = AWAY - 0.30
    k = y / AWAY                         # it stands a little nearer than the wall
    for middle, half, row, things, colours in SHELVES:
        x, z, wide = to(middle) * k, 0.65 + (504 - row) * UNIT * k, half * UNIT * k
        s.use(stuff.wood("#9a6a45")).box((x, y, z - 0.03), (2 * wide, 0.40, 0.06), 0.012)
        for side in (-1, 1):
            s.use(stuff.wood("#7d5236")).box((x + side * wide * 0.78, y + 0.04, z - 0.13), (0.06, 0.28, 0.05), 0.008, (math.radians(-38), 0, 0))
            s.box((x + side * wide * 0.78, y + 0.17, z - 0.14), (0.06, 0.05, 0.20), 0.008)
        for i, (kind, colour) in enumerate(zip(things, colours)):
            on_a_shelf(s, kind, x + wide * (2 * (i + 0.5) / len(things) - 1) * 0.94, y, z, colour)
    y = fireplace.FRONT - 0.08
    for kind, unit, colour in MANTEL:
        on_a_shelf(s, kind, (unit - 1800) * y / 2900, y, fireplace.SHELF + 0.07, colour)


def strings(s):
    """Onions and garlic, plaited by their stalks, on a nail in the plate."""
    y = AWAY - 0.32
    for unit, row, long, colour in STRINGS:
        x, z = to(unit), up(row)
        s.use(hue("#b8955c", worn=0, vary=0)).tube([(x, y, z + 0.12), (x + 0.01, y, z - long * UNIT)], 0.016, 6)
        s.use(hue(colour, second="#f4c27a" if colour.startswith("#d9") else "#f8f2e6", rough=0.4, mottle=0.25, worn=0, vary=0))
        n = 7
        for i in range(n):
            side = -1 if i % 2 else 1
            at = (x + side * 0.062, y - 0.02, z - long * UNIT * (i + 0.6) / n)
            s.ball(at, 0.078, (1, 1, 0.92), 3)
            s.tube([(at[0], at[1], at[2] + 0.055), (x + side * 0.015, y, at[2] + 0.13)], [0.024, 0.008], 6)


def crates():
    for unit, row, size, high, seed in CRATES:
        x, y, _ = spot(unit, row)
        kit.stand(crate(seed, "#b98a58"), (x, y + size / 2, high * 0.985), size / 0.32, 0.06 * ((seed * 7) % 5 - 2), THING)


def counter(s):
    x0, x1, row, deep, tall = COUNTER
    a, y, k = spot(x0, row)
    b = spot(x1, row)[0]
    n = 17
    for i in range(n):                  # its front, board by board
        s.use(stuff.wood(("#a8764e", "#96683f", "#b18058")[i % 3])).box((a + (b - a) * (i + 0.5) / n, y + 0.03, tall / 2 + 0.03), ((b - a) / n - 0.006, 0.05, tall - 0.06), 0.006)
    s.use(stuff.wood("#6b4634")).box(((a + b) / 2, y + 0.03, 0.03), (b - a, 0.09, 0.06), 0.008)
    for x in (a, b):
        s.use(stuff.wood("#96683f")).box((x, y + deep / 2, tall / 2), (0.05, deep, tall), 0.008)
    m = 5
    for i in range(m):                  # its top
        s.use(stuff.wood(("#c49163", "#b88556")[i % 2])).box(((a + b) / 2, y - 0.05 + (deep + 0.05) * (i + 0.5) / m, tall + 0.03), (b - a + 0.14, (deep + 0.05) / m - 0.004, 0.06), 0.010)
    return a, b, y, tall + 0.06


def teapot(s, x, y, z, r, colour):
    """Round, a dotted band, its lid with a gold knob; the spout to the right."""
    s.use(glazed(colour)).lathe([(r * 0.55, 0), (r * 0.62, r * 0.04), (r * 0.95, r * 0.45), (r, r * 0.80), (r * 0.86, r * 1.22), (r * 0.52, r * 1.45)], 34, (x, y, z))
    s.lathe([(r * 0.56, r * 1.44), (r * 0.50, r * 1.54), (r * 0.18, r * 1.70), (0, r * 1.72)], 30, (x, y, z))
    s.tube([(x + 0.86 * r, y, z + 0.55 * r), (x + 1.26 * r, y, z + 0.80 * r), (x + 1.44 * r, y, z + 1.24 * r), (x + 1.62 * r, y, z + 1.36 * r)], [0.24 * r, 0.17 * r, 0.12 * r, 0.10 * r], 14)
    s.tube([(x + r * (-0.86 - 0.62 * math.sin(a)), y, z + r * (0.82 + 0.42 * math.cos(a))) for a in [math.pi * i / 14 for i in range(15)]], 0.105 * r, 10)
    s.use(hue("#e8b64a", rough=0.35, metal=0.4, worn=0.2, vary=0)).ball((x, y, z + 1.80 * r), 0.13 * r, n=2)
    s.use(hue("#f4e8d6", worn=0, vary=0))
    for i in range(22):
        a = math.tau * i / 22
        s.ball((x + 0.985 * r * math.cos(a), y + 0.985 * r * math.sin(a), z + 0.62 * r), 0.045 * r, n=1)


def stand():
    s = Shape("kitchen-shelves", 21)
    shelves(s)
    strings(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    crates()
    s = Shape("kitchen-counter", 22)
    a, b, y, top = counter(s)
    for i, colour in enumerate(TEAPOTS):
        teapot(s, a + (b - a) * (i + 0.5) / len(TEAPOTS), y + 0.48, top, 0.130, colour)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
