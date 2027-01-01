"""The room round the hearth: boards, a plastered wall with stones showing, a
window on a bright morning, a table of vegetables, shelves, herbs to dry."""
import math

import kit
from kinds import GLASS, LITTLE, THING
from kit import TAU, Shape, hue

from .hearth import BODY, FRONT, HALF, MANTEL, MIDDLE, iron, oak, stone
from .views import WALL, across

WINDOW = across(2330)
SILL, WIDE, HIGH = 0.86, 0.46, 0.52  # the window's foot, half its width, its straight sides

GLAZES = ("#5d83b5", "#c8553d", "#e2b04a", "#5f9f8f", "#efe3cb")


def glaze(i):
    return hue(GLAZES[i % 5], rough=0.3, mottle=0.06, worn=0.15, vary=0)


def head(x):
    """The window's round head, from its middle."""
    return SILL + HIGH + math.sqrt(max(0.0, WIDE ** 2 - x ** 2))


def floor():
    s = Shape("boards", 2)
    x, i = -6.0, 0
    while x < 6.0:
        w = s.rnd.uniform(0.20, 0.27)
        y = 4.2 - s.rnd.uniform(0, 1.4)
        while y < WALL + 0.2:
            long = s.rnd.uniform(1.6, 2.6)
            s.use(hue(("#b57c4e", "#a66f45", "#c08a5a", "#9c6840")[s.rnd.randrange(4)], second="#754a30", wood="y", mottle=0.12, bump=0.4, worn=0.3, vary=0))
            s.box((x + w / 2, y + long / 2, -0.03), (w - 0.008, long - 0.008, 0.06), 0.006)
            y += long
        x += w
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def wall():
    plaster = hue("#e6c79c", second="#d5b083", mottle=0.10, grain=9, bump=0.45, worn=0, vary=0, rough=0.97)
    s = Shape("plaster")
    s.use(plaster)
    n, w = 24, WINDOW
    left, right, top = -6.5, 6.5, 2.7
    for a, b in ((left, MIDDLE - HALF - 0.05), (MIDDLE + HALF + 0.05, w - WIDE)):  # (open behind the hearth)
        s.slab([(a, 0), (b, 0), (b, top), (a, top)], WALL, WALL + 0.25)
    s.slab([(w + WIDE, 0), (right, 0), (right, top), (w + WIDE, top)], WALL, WALL + 0.25)
    s.slab([(w - WIDE, 0), (w + WIDE, 0), (w + WIDE, SILL), (w - WIDE, SILL)], WALL, WALL + 0.25)
    xs = [-WIDE + 2 * WIDE * i / n for i in range(n + 1)]
    for a, b in zip(xs, xs[1:]):
        s.slab([(w + a, head(a)), (w + b, head(b)), (w + b, top), (w + a, top)], WALL, WALL + 0.25)
    # where the plaster has come off, the stones show
    for cx, cz, wide, tall in ((across(530), 1.35, 0.75, 0.45), (across(710), 0.38, 0.5, 0.3), (across(2760), 0.55, 0.6, 0.34), (across(3060), 1.45, 0.8, 0.42), (across(1990), 1.62, 0.34, 0.2)):
        z, row = cz - tall, 0
        while z < cz + tall:
            half = wide * math.sqrt(max(0.0, 1 - ((z + 0.06 - cz) / tall) ** 2)) * s.rnd.uniform(0.75, 1.0)
            x = cx - half
            while x < cx + half - 0.08:
                b = s.rnd.uniform(0.17, 0.28)
                s.use(stone(s.rnd.randrange(4))).box((x + b / 2, WALL - 0.004, z + 0.06), (b - 0.014, 0.07, 0.108), 0.022)
                x += b
            z, row = z + 0.122, row + 1
    for a, b in ((left, MIDDLE - BODY), (MIDDLE + BODY, right)):
        s.use(oak(1)).box(((a + b) / 2, WALL - 0.02, 0.06), (b - a, 0.05, 0.12), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def window():
    s = Shape("window", 4)
    w, n = WINDOW, 9
    for i in range(n):  # a ring of stones round its head, and up its sides
        a = math.pi * (i + 0.5) / n
        s.use(stone(i)).box((w + (WIDE + 0.07) * math.cos(a), WALL - 0.03, SILL + HIGH + (WIDE + 0.07) * math.sin(a)), (0.15, 0.13, 0.172), 0.022, (0, -a, 0))
    for side in (-1, 1):
        for i in range(3):
            s.use(stone(i + 2)).box((w + side * (WIDE + 0.07), WALL - 0.03, SILL + (i + 0.5) * HIGH / 3), (0.15, 0.13, HIGH / 3 - 0.01), 0.022)
    s.use(oak(2)).box((w, WALL - 0.09, SILL - 0.03), (2 * WIDE + 0.36, 0.30, 0.07), 0.014)
    s.use(oak(0)).box((w, WALL + 0.12, SILL + 0.48), (0.045, 0.05, 1.0), 0.008).box((w, WALL + 0.12, SILL + HIGH - 0.02), (2 * WIDE, 0.05, 0.045), 0.008)
    arc = [(w + (WIDE - 0.02) * math.cos(math.pi * i / 20), WALL + 0.12, SILL + HIGH + (WIDE - 0.02) * math.sin(math.pi * i / 20)) for i in range(21)]
    s.tube([(w + WIDE - 0.02, WALL + 0.12, SILL), *arc, (w - WIDE + 0.02, WALL + 0.12, SILL)], 0.026, 8, about=(0, 1, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    # the morning outside: sky, a far hill, a green one
    far = Shape("outside")
    sky = [(c, 11.5 - 0.05 * i, lambda x, z=z: z) for i, (c, z) in enumerate((("#6fb2e6", 5.0), ("#80bbe8", 1.98), ("#92c5ea", 1.80), ("#a5cfec", 1.66), ("#b9daef", 1.54), ("#cfe5ee", 1.43)))]
    hills = [("#9ab2cb", 10.5, lambda x: 1.27 + 0.15 * math.sin(x * 1.9 + 1)), ("#a9c77a", 10.2, lambda x: 1.13 + 0.06 * math.sin(x * 2.9)), ("#86ad54", 10.0, lambda x: 1.00 + 0.05 * math.sin(x * 2.3 + 2))]
    for colour, y, tops in sky + hills:
        far.use(hue(colour, glow=0.62, worn=0, vary=0, mottle=0.03, bump=0))
        xs = [w - 1.5 + 0.1 * i for i in range(50)]
        far.sheet([[(x, y, -1.0) for x in xs], [(x, y, tops(x)) for x in xs]])
    kit.stand(far.mesh(), (0, 0, 0), index=GLASS)


def jar(s, at, tall, r, i):
    x, y, z = at
    s.use(glaze(i)).lathe([(r * 0.72, 0), (r * 0.98, tall * 0.25), (r, tall * 0.55), (r * 0.80, tall * 0.84), (r * 0.66, tall * 0.90), (r * 0.72, tall)], 20, at)
    s.use(hue("#f4e7cd", worn=0, vary=0)).lathe([(r * 0.82, 0), (r * 0.86, tall * 0.06), (r * 0.5, tall * 0.13)], 20, (x, y, z + tall * 0.95))


def bowls(s, at, many, i):
    for k in range(many):
        s.use(glaze(i)).lathe([(0.045, 0), (0.09, 0.03), (0.112, 0.075), (0.104, 0.077), (0.06, 0.03)], 22, (at[0], at[1], at[2] + k * 0.034), close=False)


def shelf(s, x, z, wide):
    s.use(oak(1)).box((x, WALL - 0.13, z), (wide, 0.26, 0.045), 0.010)
    for side in (-1, 1):
        s.use(iron()).tube([(x + side * wide * 0.36, WALL - 0.22, z - 0.03), (x + side * wide * 0.36, WALL - 0.03, z - 0.17)], 0.012, 8)


def shelves():
    s = Shape("shelves", 9)
    beam = MANTEL + 0.125
    for u, k in ((-1.06, 0), (-0.80, 4)):
        jar(s, (MIDDLE + u, FRONT - 0.02, beam), 0.20 + 0.03 * (k % 3), 0.085, k)
    for u, k in ((0.68, 2), (1.04, 3)):  # low: the film's line is read above them
        bowls(s, (MIDDLE + u, FRONT - 0.02, beam), 1, k)
    for x, z in ((across(590), 1.02), (across(310), 1.38), (across(2950), 1.18), (across(3300), 0.92)):
        shelf(s, x, z, 0.95)
        for j, u in enumerate((-0.34, -0.10, 0.14, 0.35)):
            if j % 2:
                bowls(s, (x + u, WALL - 0.13, z + 0.024), 3 - j // 2, j + round(x))
            else:
                jar(s, (x + u, WALL - 0.13, z + 0.022), 0.21 + 0.02 * j, 0.082, j + round(x) + 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def beams():
    """The ceiling's, toward us, and what hangs from a pole along the wall."""
    s = Shape("beams", 3)
    for u in (390, 950, 2030, 2720, 3260):
        s.use(oak(u % 3)).box((across(u), WALL - 1.2, 1.99), (0.19, 2.6, 0.19), 0.02)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, (u, kind) in enumerate(((2655, "onions"), (2780, "herbs"), (3050, "garlic"), (680, "garlic"), (830, "herbs"), (160, "onions"))):
        bunch(across(u, WALL - 0.16), kind, i)


def bunch(x, kind, seed):
    s = Shape(f"bunch-{kind}", seed)
    s.use(hue("#c9a86a", worn=0, vary=0)).tube([(0, 0, 0.1), (0, 0, -0.62 if kind != "herbs" else -0.16)], 0.010, 6)
    if kind == "herbs":
        for i in range(34):
            a, out = s.rnd.uniform(0, TAU), s.rnd.uniform(0.02, 0.13)
            foot = (out * math.cos(a), out * math.sin(a) * 0.7, -0.52 + s.rnd.uniform(-0.05, 0.12))
            s.use(hue(("#6f9148", "#86a858", "#58783c")[i % 3], worn=0, vary=0)).tube([(0, 0, -0.14), (foot[0] * 0.5, foot[1] * 0.5, -0.30), foot], [0.006, 0.020, 0.004], 6)
        s.use(hue("#c8553d", worn=0, vary=0)).tube([(0, 0, -0.13), (0, 0, -0.17)], 0.026, 10)
    else:
        skin = ("#d98a3a", "#b9652a") if kind == "onions" else ("#f5ead6", "#d9c3b4")
        for i in range(8):
            a, z = i * 2.4, -0.12 - i * 0.062
            r = 0.064 if kind == "onions" else 0.052
            at = (0.062 * math.cos(a), -0.035 + 0.04 * math.sin(a), z)
            s.use(hue(skin[0], second=skin[1], rough=0.5, mottle=0.1, grain=8, worn=0, vary=0)).ball(at, r, (1, 1, 0.92), 3)
            s.tube([(at[0], at[1], z + r * 0.8), (at[0] * 0.3, at[1] * 0.3, z + r * 1.9)], [0.022, 0.006], 8)
    kit.stand(s.mesh(), (x, WALL - 0.16, 1.93), index=THING)


def cabbage(s, at):
    """A heart with its outer leaves folded round it."""
    x, y, z = at
    s.use(hue("#b5d07a", second="#93b85a", mottle=0.12, grain=8, worn=0, vary=0)).ball(at, 0.115, (1, 1, 0.95), 3, 0.06)
    for i in range(7):
        a, low = i * 2.4, -0.25 + 0.06 * i
        way = (math.cos(a) * 0.6, math.sin(a) * 0.5, low)
        s.use(hue(("#7fac4e", "#94bd5e")[i % 2], second="#5f8f3f", mottle=0.15, grain=10, bump=0.5, worn=0.2, vary=0))
        s.ball((x + way[0] * 0.055, y + way[1] * 0.055, z + way[2] * 0.055), 0.118, (1, 1, 0.92), 3, 0.10)


def table():
    """Under the window: what the next pot is made of."""
    s = Shape("table", 5)
    y, top, half = WALL - 0.42, 0.56, 0.86
    for i in range(4):
        s.use(oak(i)).box((0, y - 0.24 + i * 0.16, top), (2 * half, 0.155, 0.055), 0.010)
    s.use(oak(1)).box((0, y - 0.24, top - 0.08), (2 * half - 0.16, 0.05, 0.11), 0.008)
    for side in (-1, 1):
        for deep in (-0.24, 0.22):
            s.use(oak(2)).box((side * (half - 0.11), y + deep, top / 2 - 0.02), (0.085, 0.085, top - 0.02), 0.010)
    z = top + 0.028
    s.use(hue("#d9a25e", second="#b87c3f", wood=True, worn=0.3, vary=0)).box((0.50, y - 0.12, z + 0.014), (0.50, 0.30, 0.028), 0.01)
    for i, (x, tall) in enumerate(((0.38, 0.0), (0.46, 0.05), (0.55, -0.02))):  # carrots
        a, b = (x, y - 0.20 + tall, z + 0.056), (x + 0.20, y - 0.10 + tall, z + 0.050)
        s.use(hue("#ef8433", second="#d96a22", worn=0, vary=0)).tube([b, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.055), a], [0.030, 0.024, 0.006], 10)
        for k in range(3):
            s.use(hue("#6f9f48", worn=0, vary=0)).tube([b, (b[0] + 0.07, b[1] + 0.02 * (k - 1), b[2] + 0.02 + 0.02 * k)], [0.008, 0.014], 6)
    cabbage(s, (-0.14, y - 0.05, z + 0.125))
    for x, d in ((0.10, -0.13), (0.20, 0.02)):
        s.use(hue("#d98a3a", second="#b9652a", rough=0.5, worn=0, vary=0)).ball((x, y + d, z + 0.065), 0.068, (1, 1, 0.92), 3)
    bowls(s, (-0.52, y - 0.05, z), 4, 0)
    bowls(s, (-0.77, y - 0.02, z), 2, 1)  # low: nothing looks over the old turtle's shell
    kit.stand(s.mesh(), (WINDOW, 0, 0), index=THING)


def basket():
    """Firewood by the hearth's other side."""
    s = Shape("firewood", 7)
    bark = hue("#7b5844", second="#573c30", mottle=0.2, grain=22, bump=0.8, worn=0.15, vary=0)
    ends = hue("#dcb07a", second="#bd8c58", mottle=0.12, grain=30, bump=0.2, worn=0, vary=0)
    for row in range(4):
        for i in range(5 - row):
            x, z = (i - (4 - row) / 2) * 0.155, 0.075 + row * 0.132
            s.use(bark).tube([(x, -0.22, z), (x, 0.22, z)], 0.073, 14)
            s.use(ends).tube([(x, -0.226, z), (x, -0.20, z)], 0.062, 14)
    x = MIDDLE - BODY - 0.62
    kit.stand(s.mesh(), (x, WALL - 0.34, 0), index=THING)


def crumbs():
    """Chips of bark on the boards."""
    s = Shape("chips", 2)
    for _ in range(26):
        s.use(hue("#8a6248", worn=0, vary=0)).box((MIDDLE - BODY - 0.6 + s.rnd.gauss(0, 0.5), FRONT - 0.45 + s.rnd.gauss(0, 0.2), 0.008), (0.045, 0.02, 0.012), 0.003, (0, 0, s.rnd.uniform(0, 3)))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build():
    for make in (floor, wall, window, shelves, beams, table, basket, crumbs):
        make()
