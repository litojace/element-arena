"""The park's far lawn: rose arbors, statues of the sun and of a bird, and
round beds of flowers between them, each with open grass round it."""
import math

import kit
from camera import GROUND
from kinds import THING
from kit import Shape, hue
from marblework import column
from nature import leafy, leaves

from . import palette as P
from .land import LAWN, marble
from .props import bird, gilt, sunburst

TAU = math.tau
ROW = 399           # where their feet are seen: on the grass past the canal
WHITE = "#f3ecdc"
# What stands where. The west has the most: little else rises behind its hedge.
SPOTS = (
    (4.35, "bed"), (6.05, "arbor"), (7.75, "bed"), (9.55, "sun"), (11.25, "bed"), (13.05, "bird"), (14.50, "bed"),
    (16.00, "arbor"), (18.55, "bed"), (22.40, "sun"), (25.30, "bed"), (28.40, "arbor"), (34.90, "bed"), (39.60, "bird"),
    (51.30, "bed"), (53.20, "arbor"), (55.10, "bed"), (57.00, "sun"),
)
# Half the room a tall one takes from the park's far row, which stands behind it.
ROOM = {"arbor": 0.68, "sun": 0.40, "bird": 0.42}


def flower_bed(seed):
    """A round bed: a clipped rim, rings of flowers, one ball in the middle."""
    s, rim, wide, deep = Shape("flowerBed", seed), leaves(P.HEDGE), 0.56, 0.44
    s.use(hue("#6d4c3c", mottle=0.3, worn=0)).lathe([(wide - 0.04, -0.03), (wide - 0.06, 0.04), (0.01, 0.07)], 30)
    for i in range(24):
        a = i * TAU / 24
        leafy(s, (wide * math.cos(a), deep * math.sin(a), 0.055), 0.078, rim, (1, 1, 0.95), 46, (0.018, 0.030))
    for ring, (r, n) in enumerate(((0.44, 30), (0.34, 24), (0.24, 17))):
        s.use(hue(P.PETALS[(seed + ring) % 4], worn=0, vary=0, mottle=0.08))
        for i in range(n):
            a, k = i * TAU / n, r + s.rnd.uniform(-0.03, 0.03)
            s.ball((k * math.cos(a), k * deep / wide * math.sin(a), 0.085 + 0.025 * ring + s.rnd.uniform(0, 0.02)), s.rnd.uniform(0.026, 0.036), (1, 1, 0.8), 1)
    s.use(kit.timber("#8c6a48")).tube([(0, 0, 0.0), (0, 0, 0.20)], 0.018, 8)
    leafy(s, (0, 0, 0.27), 0.125, rim, (1, 1, 0.95), 130, (0.020, 0.032), -0.9)
    return s.mesh()


def rose_arbor(seed):
    """A white arch of lattice with roses climbing over it."""
    s, half, spring, deep = Shape("roseArbor", seed), 0.44, 0.50, 0.15
    s.use(hue(WHITE, second="#d8cdbb", mottle=0.10, worn=0.3))
    arch = lambda r, y: [(r * math.cos(a), y, spring + r * math.sin(a)) for a in (math.pi * i / 20 for i in range(21))]
    for y in (-deep, deep):
        for r in (half - 0.075, half + 0.075):
            s.tube(arch(r, y), 0.017, 6)
            for side in (-1, 1):
                s.box((side * r, y, spring / 2 - 0.02), (0.036, 0.036, spring + 0.04), 0.006)
    # the lattice: laths between the two posts of each leg, and over the arch
    for side in (-1, 1):
        for i in range(5):
            z = 0.04 + i * 0.095
            for a, b in ((-1, 1), (1, -1)):
                s.tube([(side * half + a * 0.075, -deep, z), (side * half + b * 0.075, -deep, z + 0.10)], 0.009, 5)
    for i in range(1, 12):
        a = math.pi * i / 12
        at = lambda r, y: (r * math.cos(a), y, spring + r * math.sin(a))
        s.tube([at(half - 0.075, -deep), at(half + 0.075, -deep)], 0.010, 5)
        s.tube([at(half + 0.075, -deep), at(half + 0.075, deep)], 0.012, 5)
    # the roses: up both legs and thick over the top
    leaf, roses = leaves(P.HEDGE), [hue(c, worn=0, vary=0, mottle=0.10) for c in ("#f08aa6", "#ffc2cf", "#e4607f")]
    climb = [(side * (half + 0.03), z) for side in (-1, 1) for z in (0.05, 0.17, 0.30, 0.43)] + [((half + 0.05) * math.cos(a), spring + (half + 0.05) * math.sin(a)) for a in (math.pi * (i + 0.5) / 9 for i in range(9))]
    for x, z in climb:
        size = s.rnd.uniform(0.075, 0.105)
        leafy(s, (x, -deep - 0.01, z), size, leaf, (1, 0.8, 1), 70, (0.024, 0.040), -0.9)
        for _ in range(4):
            a, k = s.rnd.uniform(0, TAU), size * s.rnd.uniform(0.2, 0.95)
            s.use(roses[s.rnd.randrange(3)]).ball((x + k * math.cos(a), -deep - size * 0.85, z + k * math.sin(a)), s.rnd.uniform(0.022, 0.033), (1, 0.7, 1), 2)
    return s.mesh()


def plinth(s, tall):
    """A stepped marble foot, and the height of its top."""
    s.use(marble(1)).box((0, 0, 0.02), (0.52, 0.44, 0.10), 0.014)
    s.use(marble(0)).box((0, 0, 0.10), (0.42, 0.35, 0.08), 0.012)
    s.box((0, 0, 0.12 + tall / 2), (0.32, 0.27, tall), 0.012)
    s.use(marble(2)).box((0, 0, 0.14 + tall), (0.40, 0.34, 0.05), 0.010)
    return 0.165 + tall


def sun_statue(seed):
    """The Promenade's gilt sun, on a marble column."""
    s = Shape("sunStatue", seed)
    top = plinth(s, 0.16)
    column(s, 0, 0, top - 0.01, 0.062, 0.46, marble)
    s.use(gilt()).ball((0, 0, top + 0.47), 0.035)
    sunburst(s, 0, -0.02, top + 0.47 + 0.15, 0.17, whole=True)  # its lowest ray in the ball
    return s.mesh()


def bird_statue(seed):
    """A crystal hummingbird on a tall marble block."""
    s = Shape("birdStatue", seed)
    bird(s, (0, 0, plinth(s, 0.30) - 0.005), 0.86)
    return s.mesh()


MAKE = {"bed": flower_bed, "arbor": rose_arbor, "sun": sun_statue, "bird": bird_statue}


def plant(terrain):
    """Stands every thing of the garden on its lawn."""
    y, made = GROUND.y_at(ROW, LAWN), {}
    for i, (x, kind) in enumerate(SPOTS):
        shape = (kind, i % 4 if kind == "bed" else 0)
        made[shape] = made.get(shape) or MAKE[kind](90 + shape[1])
        kit.stand(made[shape], (x, y, float(terrain.ground(x, y)) - 0.01), 1.0, 0, THING)


def open_runs(start, end):
    """What is left of the far row from `start` to `end` between the tall
    things, so none stands before a glass house."""
    runs = []
    for x, kind in SPOTS:
        if kind in ROOM and start < x < end:
            runs.append((start, x - ROOM[kind]))
            start = x + ROOM[kind]
    return [*runs, (start, end)]
