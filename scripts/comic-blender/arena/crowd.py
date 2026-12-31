"""The day the Coliseum opened again: its seats full of the Vale's turtles and
hedgehogs, shoulder to shoulder, waving small flags. Only they are built: what
of the arena stands before them is cut out of them later (air.py, BEHIND)."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import THING
from vale import palette as P
from vale import props

from .bowl import AISLES
from .plan import DEEP, ROWS, WAY, WORDS, bend, seat

SHELLS = ("#7f9d5a", "#6d968f", "#a98c58", "#8a80a8")
SPINES = ("#8a6248", "#6f5346", "#a87f54")
KINDS = 10  # how many of each there are to choose from


def skin(name, colour, second=None):
    return kit.painted(f"fan-{name}", colour, second=second or colour, mottle=0.12, worn=0.15, grain=14)


def face(s, y, z, cheer, r=0.10):
    """Two shining eyes, round cheeks, a smile or an open cheer."""
    for side in (-1, 1):
        s.use(kit.painted("fan-eye", "#30221f", rough=0.25, worn=0, mottle=0)).ball((side * r * 0.45, y, z), 0.0155, (1, 0.6, 1.25), 2)
        s.use(kit.painted("fan-cheek", "#f2a48e", worn=0, mottle=0)).ball((side * r * 0.72, y + 0.012, z - 0.030), 0.015, (1, 0.5, 0.75), 2)
    s.use(kit.painted("fan-mouth", "#8a3f3a", worn=0, mottle=0))
    if cheer:
        s.ball((0, y + 0.002, z - 0.040), 0.020, (1, 0.5, 1.1), 2)
    else:
        s.tube([(0.026 * math.sin(a), y + 0.002, z - 0.028 - 0.014 * math.cos(a)) for a in np.linspace(-1.2, 1.2, 7)], 0.005, 5)


def arms(s, use, cheer, z):
    """Up in the air for a cheer, else in its lap: from the shoulders."""
    s.use(use)
    for side in (-1, 1):
        end = (side * 0.175, -0.03, z + 0.13) if cheer else (side * 0.075, -0.145, z - 0.06)
        s.tube([(side * 0.105, -0.03, z), (side * 0.155, -0.07, z + (0.05 if cheer else -0.05)), end], 0.024, 8)
        s.ball(end, 0.030, n=2)


def turtle(seed):
    s = kit.Shape("fan-turtle", seed)
    shell, cheer = SHELLS[seed % 4], seed % 3 != 0
    s.use(skin(f"shell{seed % 4}", shell, "#5f6b45")).ball((0, 0.045, 0.15), 0.165, (1.0, 0.72, 1.08), 3)
    s.use(skin("belly", "#ecd9a4")).ball((0, -0.035, 0.13), 0.125, (0.95, 0.75, 1.05), 3)
    green = skin(f"turtle{seed % 2}", ("#b5c98a", "#a3c4a4")[seed % 2])
    s.use(green).ball((0, -0.045, 0.335), 0.105, (1.05, 0.95, 0.95), 3)
    for side in (-1, 1):
        s.ball((side * 0.075, -0.15, 0.03), 0.045, (1, 1.2, 0.7), 2)
    arms(s, green, cheer, 0.21)
    face(s, -0.142, 0.345, cheer)
    return s.mesh()


def hedgehog(seed):
    s = kit.Shape("fan-hedgehog", seed)
    spine, cheer = SPINES[seed % 3], seed % 2 == 0
    coat = skin(f"spines{seed % 3}", spine, "#5c4436")
    s.use(coat).ball((0, 0.04, 0.17), 0.155, (1, 0.85, 1.1), 3)
    s.ball((0, 0.02, 0.335), 0.125, (1.05, 0.9, 1.0), 3)
    for ring, (tilt, n) in enumerate(((0.25, 9), (0.62, 13), (1.02, 15))):  # its quills, soft tufts all round the back
        for i in range(n):
            a = math.pi * (-0.12 + 1.24 * (i + 0.5 * (ring % 2)) / (n - 1))
            d = (math.cos(a) * math.sin(tilt + 0.5), 0.35 * math.sin(a) + 0.1, math.cos(tilt + 0.3) if ring else 1.0)
            k = 1 / math.sqrt(sum(v * v for v in d))
            d = [v * k for v in d]
            b = [d[0] * 0.10, 0.02 + d[1] * 0.10, 0.335 + d[2] * 0.10]
            s.tube([tuple(b), tuple(b[j] + d[j] * 0.075 for j in range(3))], 0.020, 6)
    cream = skin("hedgehog-face", "#f4dfc0")
    s.use(cream).ball((0, -0.045, 0.325), 0.098, (1.05, 0.85, 0.92), 3)
    s.ball((0, -0.06, 0.14), 0.110, (0.95, 0.75, 1.05), 3)
    for side in (-1, 1):
        s.ball((side * 0.075, -0.15, 0.03), 0.040, (1, 1.2, 0.7), 2)
    arms(s, cream, cheer, 0.21)
    s.use(kit.painted("fan-eye", "#30221f", rough=0.25, worn=0, mottle=0)).ball((0, -0.135, 0.322), 0.014, n=2)
    face(s, -0.128, 0.343, cheer)
    return s.mesh()


def little_flag(seed):
    """A small flag on a stick, held at a paw's height."""
    s = kit.Shape("little-flag", seed)
    s.use(props.wood(2)).tube([(0, 0, 0), (0.03, 0, 0.40)], 0.010, 6)
    us = [k / 6 for k in range(7)]
    line = lambda v: [(0.03 + 0.21 * u, 0.018 * math.sin(u * 5 + seed), 0.39 - 0.13 * v * (1 - 0.25 * u) - 0.012 * math.sin(u * 5)) for u in us]
    s.use(props.cloth((P.GOLD_CLOTH, P.BLUE_CLOTH)[seed % 2])).sheet([line(1), line(0.5), line(0)])
    return s.mesh()


def build(camera, look_only=False):
    r = np.random.default_rng(88)
    fans = [[make(i) for i in range(KINDS)] for make in (turtle, hedgehog)]
    waved = [little_flag(i) for i in range(4)]
    for row in range(ROWS):
        back, top = seat(row)
        x = -10.4 + float(r.uniform(0, 0.3))
        while x < 10.4:
            x += float(r.uniform(0.30, 0.38))
            if r.random() > 0.94 or min(abs(x - a) for a in AISLES) < 0.33:
                continue  # somebody went for snacks; the stairs stay clear
            y = bend(x) + back + DEEP * 0.36
            size, turn = float(r.uniform(0.84, 1.04)), float(r.uniform(-0.25, 0.25)) - 0.05 * x
            kit.stand(fans[int(r.random() < 0.5)][int(r.integers(KINDS))], (x, y, top), size, turn, THING)
            # where a caption runs, only the lowest row waves flags
            if r.random() < 0.16 and (row == 0 or abs(x) > WORDS):
                kit.stand(waved[int(r.integers(4))], (x + 0.17 * size, y - 0.03, top + 0.33 * size), 1.0, float(r.uniform(-0.2, 0.2)), THING)
    model.sun(way=WAY)
    model.sky()
    return camera
