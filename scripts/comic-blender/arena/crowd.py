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


from .plan import AISLES, DEEP, ROWS, WAY, WORDS, bend, seat, seated
from .ring import R

SHELLS = ("#7f9d5a", "#5f9a98", "#b08e54", "#8a7fb4", "#c07f62")
SKINS = ("#b9cf8c", "#9cc9bd", "#d9c48c", "#b9afd6")
SPINES = ("#8a6248", "#6a5148", "#b58a58", "#9a5f45")
SCARVES = (P.GOLD_CLOTH, R.CLOTH, "#c65a4a")
BESIDE = 0.28  # how near the middle of the stairs somebody sits
KINDS = 20  # how many of each there are to choose from
UP, ONE, LAP = "both arms up", "one arm up", "paws in its lap"
POSES = (UP, ONE, UP, LAP, UP, ONE)


def skin(name, colour, second=None):
    return kit.painted(f"fan-{name}", colour, second=second or colour, mottle=0.12, worn=0.15, grain=14)


def plain(name, colour):
    return kit.painted(f"fan-{name}", colour, worn=0, mottle=0)


class Head:
    """A round head. Its face is drawn on it: `at` finds the point of its
    front that lies `u` across and `v` up, as shares of its half width and
    height."""

    def __init__(self, y, z, wide, deep, tall):
        self.y, self.z, self.wide, self.deep, self.tall = y, z, wide, deep, tall

    def ball(self, s):
        s.ball((0, self.y, self.z), 1.0, (self.wide, self.deep, self.tall), 3)

    def at(self, u, v, out=0.0):
        return u * self.wide, self.y - self.deep * math.sqrt(max(0.0, 1 - u * u - v * v)) - out, self.z + v * self.tall


def face(s, head, seed):
    """Glad, every one: eyes shining or shut with laughing, round cheeks, a
    wide smile or a laugh. Big enough to read from the sand."""
    dark, laughs, shut = plain("eye", "#38251f"), seed % 5 in (0, 2, 3), seed % 4 == 1
    for side in (-1, 1):
        s.use(dark)
        if shut:
            s.tube([head.at(side * 0.42 + 0.17 * k, 0.08 + 0.15 * (1 - k * k), 0.002) for k in np.linspace(-1, 1, 7)], 0.0075, 5)
        else:
            s.ball(head.at(side * 0.42, 0.13), 0.0170, (1, 0.5, 1.25), 2)
        s.use(plain("cheek", "#f0917f")).ball(head.at(side * 0.70, -0.20), 0.0190, (1, 0.45, 0.72), 2)
    if laughs:  # an open mouth, flat above and round below, and its tongue
        across = np.linspace(-1, 1, 13)
        lip = lambda k, low: head.at(0.36 * k, -0.17 + 0.05 * k * k - 0.44 * low * math.sqrt(max(0.0, 1 - k * k)), 0.006)
        s.use(plain("mouth", "#7a2f2c")).sheet([[lip(k, low) for k in across] for low in (1.0, 0.66, 0.33, 0.0)])
        s.use(plain("tongue", "#e8857a")).ball(head.at(0, -0.46, 0.004), 0.019, (1.1, 0.35, 0.6), 2)
    else:
        s.use(dark).tube([head.at(0.40 * k, -0.42 + 0.24 * k * k, 0.002) for k in np.linspace(-1, 1, 9)], 0.0080, 5)


def arms(s, use, pose, z):
    """From the shoulders: up in the air for a cheer, else in its lap."""
    s.use(use)
    for side in (-1, 1):
        cheers = pose == UP or (pose == ONE and side == 1)
        end = (side * 0.185, -0.03, z + 0.17) if cheers else (side * 0.075, -0.145, z - 0.06)
        s.tube([(side * 0.105, -0.03, z), (side * 0.165, -0.06, z + (0.06 if cheers else -0.05)), end], 0.026, 8)
        s.ball(end, 0.033, n=2)


def scarf(s, seed):
    """Some came in their team's colors."""
    if seed % 3 == 0:
        ring = [(0.105 * math.cos(a), -0.02 + 0.095 * math.sin(a), 0.232 + 0.012 * math.sin(a * 2)) for a in np.linspace(0, math.tau, 17)]
        s.use(props.cloth(SCARVES[(seed // 3) % 3])).tube(ring, 0.024, 7)


def turtle(seed):
    s = kit.Shape("fan-turtle", seed)
    s.use(skin(f"shell{seed % 5}", SHELLS[seed % 5], "#5f6b45")).ball((0, 0.045, 0.15), 0.165, (1.0, 0.72, 1.08), 3)
    s.use(skin("belly", "#ecd9a4")).ball((0, -0.035, 0.13), 0.125, (0.95, 0.75, 1.05), 3)
    green = skin(f"turtle{seed % 4}", SKINS[seed % 4])
    head = Head(-0.045, 0.345, 0.130, 0.112, 0.118)
    head.ball(s.use(green))
    for side in (-1, 1):
        s.ball((side * 0.075, -0.15, 0.03), 0.045, (1, 1.2, 0.7), 2)
    arms(s, green, POSES[seed % 6], 0.20)
    scarf(s, seed)
    face(s, head, seed)
    return s.mesh()


def hedgehog(seed):
    s = kit.Shape("fan-hedgehog", seed)
    s.use(skin(f"spines{seed % 4}", SPINES[seed % 4], "#5c4436")).ball((0, 0.04, 0.17), 0.155, (1, 0.85, 1.1), 3)
    s.ball((0, 0.03, 0.345), 0.135, (1.05, 0.85, 1.0), 3)
    for ring, (tilt, n) in enumerate(((0.25, 9), (0.62, 13), (1.02, 15))):  # its quills, soft tufts all round the back
        for i in range(n):
            a = math.pi * (-0.12 + 1.24 * (i + 0.5 * (ring % 2)) / (n - 1))
            d = (math.cos(a) * math.sin(tilt + 0.5), 0.35 * math.sin(a) + 0.1, math.cos(tilt + 0.3) if ring else 1.0)
            k = 1 / math.sqrt(sum(v * v for v in d))
            d = [v * k for v in d]
            b = [d[0] * 0.11, 0.03 + d[1] * 0.11, 0.345 + d[2] * 0.11]
            s.tube([tuple(b), tuple(b[j] + d[j] * 0.072 for j in range(3))], 0.020, 6)
    cream = skin("hedgehog-face", "#f7e3c6")
    head = Head(-0.045, 0.338, 0.120, 0.102, 0.108)
    head.ball(s.use(cream))
    s.ball((0, -0.06, 0.14), 0.110, (0.95, 0.75, 1.05), 3)
    for side in (-1, 1):
        s.ball((side * 0.075, -0.15, 0.03), 0.040, (1, 1.2, 0.7), 2)
    arms(s, cream, POSES[(seed + 2) % 6], 0.20)
    scarf(s, seed + 1)
    s.use(plain("eye", "#38251f")).ball(head.at(0, 0.02), 0.0095, (1.2, 0.8, 0.9), 2)
    face(s, head, seed)
    return s.mesh()


def little_flag(seed):
    """A small flag on a stick, held at a paw's height."""
    s = kit.Shape("little-flag", seed)
    s.use(props.wood(2)).tube([(0, 0, 0), (0.03, 0, 0.40)], 0.010, 6)
    us = [k / 6 for k in range(7)]
    line = lambda v: [(0.03 + 0.21 * u, 0.018 * math.sin(u * 5 + seed), 0.39 - 0.13 * v * (1 - 0.25 * u) - 0.012 * math.sin(u * 5)) for u in us]
    s.use(props.cloth((P.GOLD_CLOTH, R.CLOTH)[seed % 2])).sheet([line(1), line(0.5), line(0)])
    return s.mesh()


def build(camera, look_only=False):
    r = np.random.default_rng(88)
    fans = [[make(i) for i in range(KINDS)] for make in (turtle, hedgehog)]
    waved = [little_flag(i) for i in range(4)]
    for row in range(ROWS):
        back, top = seat(row)
        x = -10.6 + float(r.uniform(0, 0.25))
        while x < 10.6:
            x += float(r.uniform(0.27, 0.325))
            stairs = min(AISLES, key=lambda a: abs(x - a))
            if row < ROWS - 1 and abs(x - stairs) < BESIDE:  # clear, but for those who stand at their top
                x = stairs + BESIDE
            if not seated(row, x, 0.16):
                continue
            y = bend(x) + back + DEEP * 0.36
            size, turn = float(r.uniform(0.80, 1.02 if row == ROWS - 1 and abs(x) < WORDS else 1.12)), float(r.uniform(-0.25, 0.25)) - 0.05 * x
            kit.stand(fans[int(r.random() < 0.5)][int(r.integers(KINDS))], (x, y, top), size, turn, THING)
            # where a caption runs, only the lowest row waves flags
            if r.random() < 0.16 and (row == 0 or abs(x) > WORDS):
                kit.stand(waved[int(r.integers(4))], (x + 0.17 * size, y - 0.03, top + 0.33 * size), 1.0, float(r.uniform(-0.2, 0.2)), THING)
    model.sun(way=WAY)
    model.sky()
    return camera
