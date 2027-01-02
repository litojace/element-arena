"""The hearth: rough stone round an arch, soot within, an oak beam over it,
and the great iron pot on its chain above a log fire."""
import math

import kit
from kinds import LAMP, THING
from kit import TAU, Shape, hue, timber

from .views import WALL, across

MIDDLE = across(1340)
HALF, BODY, DEEP = 0.80, 1.28, 0.34  # the opening's half, the stone's half, how far it stands out
SPRING, RISE = 0.66, 0.42            # where the arch begins and how high it goes
MANTEL = 1.36
FRONT = WALL - DEEP
OUT = (MIDDLE, FRONT + 0.26)  # the fire's own place, under the chimney
EMBERS = 0.13

STONES = (("#b8a48c", "#97836f"), ("#a8957f", "#8a7764"), ("#c4b197", "#a38e78"), ("#9f8c7b", "#806e61"))


def stone(i=0):
    colour, deep = STONES[i % 4]
    return hue(colour, second=deep, mottle=0.16, grain=15, bump=0.5, worn=0.3, vary=0.05, rough=0.95)


def soot(i=0):
    return hue(("#4a3a38", "#54423d", "#40322f")[i % 3], second="#2c2122", mottle=0.15, grain=12, bump=0.5, worn=0.08, vary=0.05)


def iron():
    return hue("#3e3a40", second="#55494a", rough=0.42, metal=0.35, mottle=0.1, bump=0.12, worn=0.35, vary=0)


def oak(i=0):
    return timber(("#a06a3e", "#8f5d36", "#b17a49")[i % 3], "#63402a", worn=0.4, vary=0.04)


def arch(x):
    """How high the opening is there."""
    return SPRING + RISE * math.sqrt(max(0.0, 1 - (x / HALF) ** 2))


def courses(s, x0, x1, z0, z1, y, deep, make, skip=lambda x, z, w, h: False, tall=0.145, wide=(0.20, 0.34)):
    """Rough blocks laid in courses, each a little its own way."""
    z, row = z0, 0
    while z < z1 - 0.02:
        h = min(tall * s.rnd.uniform(0.88, 1.12), z1 - z)
        x = x0 - s.rnd.uniform(0, 0.15)
        while x < x1:
            w = s.rnd.uniform(*wide)
            a, b = max(x, x0), min(x + w, x1)
            if b - a > 0.05 and not skip((a + b) / 2, z + h / 2, b - a, h):
                s.use(make(s.rnd.randrange(4)))
                s.box(((a + b) / 2, y + s.rnd.uniform(-0.014, 0.014), z + h / 2), (b - a - 0.012, deep, h - 0.012), 0.024, (0, s.rnd.uniform(-0.012, 0.012), 0))
            x += w
        z, row = z + h, row + 1


def ring(n):
    """n places evenly along the arch, and which way out is from each."""
    a, b = HALF + 0.085, RISE + 0.095
    fine = [(a * math.cos(math.pi * i / 400), b * math.sin(math.pi * i / 400)) for i in range(401)]
    gone = [0.0]
    for p, q in zip(fine, fine[1:]):
        gone.append(gone[-1] + math.dist(p, q))
    for k in range(n):
        x, z = fine[min(range(401), key=lambda i: abs(gone[i] - (k + 0.5) / n * gone[-1]))]
        yield x, SPRING + z, math.atan2(z / b ** 2, x / a ** 2)


def body():
    s = Shape("hearth", 3)
    inside = lambda x, z, w, h: max(abs(x) - w / 2, 0) < HALF + 0.10 and z - h / 2 < arch(min(abs(x), HALF)) + 0.11 and (abs(x) < HALF + 0.10)
    courses(s, -BODY, BODY, 0.0, MANTEL, FRONT + 0.10, 0.22, stone, inside)
    for side in (-1, 1):  # the jambs: long and short stones in turn
        z = 0.0
        for i in range(5):
            h, w = SPRING / 5, 0.20 + 0.05 * (i % 2)
            s.use(stone(i + (side > 0))).box((side * (HALF + w / 2 - 0.02), FRONT + 0.08, z + h / 2), (w, 0.27, h - 0.012), 0.024)
            z += h
    for i, (x, z, lie) in enumerate(ring(13)):  # the arch's own stones, the key a little proud
        key = i == 6
        s.use(stone(i * 3 % 4)).box((x, FRONT + (0.05 if key else 0.08), z), (0.25 if key else 0.21, 0.27, 0.168), 0.022, (0, -lie, 0))
    for side in (-1, 1):  # the sides within
        s.use(soot(1)).box((side * (HALF + 0.05), WALL + 0.1, 0.6), (0.10, 0.9, 1.3))
    s.use(stone(2)).box((0, FRONT - 0.20, 0.035), (2 * BODY + 0.16, 0.62, 0.075), 0.02)  # the hearthstone
    for side in (-1, 1):  # two corbels under the beam
        s.use(stone(1)).box((side * (BODY - 0.16), FRONT - 0.08, MANTEL - 0.09), (0.17, 0.20, 0.17), 0.03)
    s.use(oak()).box((0, FRONT + 0.02, MANTEL + 0.06), (2 * BODY + 0.24, 0.46, 0.13), 0.022)
    return s


def chimney():
    """Over the beam the stone goes on up, narrower."""
    s = Shape("chimney", 8)
    s.use(hue("#8f7c68", mottle=0.1, bump=0.5, worn=0, vary=0)).box((0, FRONT + 0.20, 2.0), (2 * BODY - 0.48, 0.2, 1.3))
    courses(s, -BODY + 0.22, BODY - 0.22, MANTEL + 0.12, 2.5, FRONT + 0.16, 0.22, stone)
    return s


def within():
    s = Shape("firebox", 5)
    s.use(soot(2)).box((0, WALL + 0.36, 0.65), (2 * HALF + 0.4, 0.1, 1.5))
    courses(s, -HALF - 0.1, HALF + 0.1, 0.0, 1.3, WALL + 0.30, 0.10, soot, tall=0.13)
    return s


def pot():
    """Round-bellied iron on three feet, its rim, two ears and a bail; the soup
    almost up to the rim."""
    s = Shape("pot", 2)
    R = 0.37
    belly = [(0.02, 0.0), (0.17, 0.012), (0.28, 0.06), (0.35, 0.15), (R, 0.25), (0.355, 0.34), (0.315, 0.42), (0.30, 0.455)]
    s.use(iron()).lathe(belly, 40, close=False)
    s.lathe([(0.30, 0.45), (0.345, 0.458), (0.352, 0.478), (0.340, 0.494), (0.296, 0.494), (0.286, 0.47), (0.285, 0.40)], 40, close=False)
    for z, r in ((0.335, 0.360), (0.150, 0.354)):
        s.lathe([(r - 0.004, z - 0.010), (r + 0.006, z), (r - 0.004, z + 0.010)], 40, close=False)
    for a in (-2.2, -0.9, 1.57):
        s.tube([(0.20 * math.cos(a), 0.20 * math.sin(a), 0.05), (0.23 * math.cos(a), 0.23 * math.sin(a), -0.045)], [0.036, 0.026], 10)
    for side in (-1, 1):
        s.tube([(side * (0.335 + 0.045 * math.sin(t * math.pi / 8)), 0, 0.43 + 0.075 * (1 - math.cos(t * math.pi / 8)) / 2) for t in range(9)], 0.014, 8)
    s.tube([(0.365 * math.cos(math.pi * i / 20), 0, 0.47 + 0.40 * math.sin(math.pi * i / 20)) for i in range(21)], 0.013, 8)
    soup = hue("#e88a35", second="#f2a94e", rough=0.25, mottle=0.12, grain=20, bump=0.2, worn=0, vary=0)
    s.use(soup).lathe([(0.289, 0.462), (0.15, 0.468), (0.01, 0.47)], 32, close=False)
    for x, y, colour in ((-0.14, -0.15, "#f6d36a"), (0.05, -0.20, "#7fae4c"), (0.16, -0.11, "#f0742f"), (-0.03, -0.07, "#f6d36a"), (-0.20, 0.0, "#7fae4c"), (0.2, 0.05, "#f6d36a")):
        s.use(hue(colour, worn=0, vary=0)).ball((x, y, 0.473), 0.034, (1, 1, 0.5), 2, 0.2)
    wood = timber("#c08a55", worn=0.3, vary=0)
    s.use(wood).tube([(0.06, 0.02, 0.36), (0.25, 0.05, 0.80)], [0.018, 0.021], 10).ball((0.25, 0.05, 0.80), 0.024)  # somebody's spoon
    return s


def chain(top, foot):
    """Links from the bar down to the bail's hook."""
    s = Shape("chain", 1)
    s.use(iron())
    n = round((top - foot) / 0.052)
    for k in range(n):
        z = foot + (k + 0.5) * (top - foot) / n
        flat = k % 2
        ring = [(0.019 * math.cos(a), 0.036 * math.sin(a)) for a in (i * TAU / 10 for i in range(11))]
        s.tube([((u, 0, z + v) if flat else (0, u, z + v)) for u, v in ring], 0.0065, 6, about=(0, 1, 0) if flat else (1, 0, 0))
    return s


def logs():
    s = Shape("logs", 6)
    ends = hue("#d8ab74", second="#b98752", mottle=0.12, grain=30, bump=0.2, worn=0, vary=0)
    bark = hue("#6b4a38", second="#4b3229", mottle=0.2, grain=22, bump=0.8, worn=0.1, vary=0)
    for x, z, lean, turn in ((-0.22, 0.10, 0.02, 0.5), (0.0, 0.09, 0, 0.0), (0.22, 0.10, -0.02, -0.5), (-0.10, 0.185, 0.02, 0.9), (0.13, 0.185, 0, -0.8)):
        c, n = math.sin(turn), math.cos(turn)
        a, b = (x - c * 0.22, -0.22 * n, z), (x + c * 0.22, 0.22 * n, z + lean)
        s.use(bark).tube([a, b], 0.052, 12)
        s.use(ends).tube([(a[0] - c * 0.003, a[1] - n * 0.003, a[2]), (a[0] + c * 0.01, a[1] + n * 0.01, a[2])], 0.044, 12)
    return s


def coals():
    s = Shape("coals", 7)
    for i in range(46):
        a, r = s.rnd.uniform(0, TAU), 0.36 * math.sqrt(s.rnd.random())
        hot = s.rnd.random() < 0.55
        s.use(hue("#ff6a24", glow=1.5, worn=0, vary=0) if hot else soot(i)).ball((r * math.cos(a), 0.62 * r * math.sin(a) + 0.02, 0.085), s.rnd.uniform(0.022, 0.042), (1, 1, 0.8), 1, 0.4)
    return s


def build():
    for make in (body, chimney, within):
        kit.stand(make().mesh(), (MIDDLE, 0, 0), index=THING)
    x, y = OUT
    hangs, k = 0.335, 0.80
    kit.stand(pot().mesh(), (x, y, hangs), k, index=THING)
    kit.stand(chain(1.35, hangs + 0.87 * k).mesh(), (x, y, 0), index=THING)
    kit.stand(logs().mesh(), (x, y, 0), index=THING)
    kit.stand(coals().mesh(), (x, y, 0), index=LAMP)
