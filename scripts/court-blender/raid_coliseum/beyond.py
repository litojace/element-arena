"""What lies round the arena: the yard toward us with what has fallen into it,
dry grass land to the sides, and behind it all an old aqueduct and mountains."""
import math

import courtkit  # noqa: F401
import kit
import nature
import numpy as np
from kinds import GRASS, THING
from rock import block, rounded

from . import mountains, palette as P
from .ground import level
from .masonry import at, beds, crystals, drum
from .stands import ROUGH, bay


# Bushes grow in thickets: the middle of each (drawn px), how many, how wide.
THICKETS = ((-330, 215, 9, 80), (-560, 430, 8, 90), (-760, 200, 10, 130), (-880, 560, 9, 100), (-420, 850, 7, 80), (-700, 760, 6, 80),
            (1950, 235, 9, 80), (2140, 550, 9, 100), (2360, 260, 10, 130), (2480, 600, 9, 100), (2020, 880, 7, 80), (2300, 800, 6, 80),
            (120, 1180, 9, 110), (470, 1110, 5, 50), (840, 1230, 8, 100), (1290, 1120, 5, 60), (1620, 1190, 9, 110), (-260, 1130, 8, 100), (1960, 1130, 8, 100))


def on(x, y):
    return at(x, y, float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0]))


def aqueduct():
    """It comes over the plain from the left and breaks off before the arena;
    on the right a last stretch of it still stands."""
    s = kit.Shape("aqueduct")
    for k in range(38):
        x = -1010 + 95 * k
        if -300 < x < 1900:
            continue
        whole = {5: 0.0, 6: 0.7, 7: 0.4, 31: 0.5, 32: 0.75, 35: 0.0}.get(k, 1)
        bay(s, x, 47.5, 32, 0, 40, 74, -150 - 8 * math.sin(k / 3), 26, whole, 300 + k)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cypress(seed):
    """A tall narrow evergreen."""
    s = kit.Shape("cypress", seed)
    s.use(kit.hue(P.WOOD_DARK, vary=0)).tube([(0, 0, -0.05), (0, 0, 0.25)], 0.05, 7)
    leaf = nature.leaves(P.CYPRESS)
    for k in range(7):
        t = k / 6
        nature.leafy(s, (0.03 * math.sin(k * 2.1), 0.02, 0.26 + 0.98 * t), 0.21 * (1 - 0.70 * t) * (0.86 + 0.14 * math.sin(k * 1.7)), leaf, (1, 1, 1.35), 70, (0.05, 0.08))
    return s.mesh()


def trees():
    r = np.random.default_rng(14)
    tall, low = [cypress(k) for k in (1, 2)], [nature.bush(k, P.CYPRESS) for k in (1, 2, 3)]
    for k, (x, y) in enumerate(((-300, 190), (-352, 250), (-300, 560), (-520, 420), (-690, 170), (-840, 520), (1900, 210), (1958, 260), (2110, 520), (1886, 640), (2330, 230), (2480, 560), (-620, 720), (2240, 760))):
        kit.stand(tall[k % 2], on(x, y), float(r.uniform(0.85, 1.25)), float(r.uniform(0, 6)), GRASS)
    for k, (x, y, many, wide) in enumerate(THICKETS):
        for _ in range(many):
            a, q = float(r.uniform(0, math.tau)), wide * math.sqrt(float(r.random()))
            size = float(r.uniform(0.7, 1.7)) * (1.15 - 0.6 * q / wide)
            kit.stand(low[int(r.integers(3))], on(x + q * math.cos(a), y + 0.5 * q * math.sin(a)), size, float(r.uniform(0, 6)), GRASS)


def lying(name, x, y, r, long, turn, seed):
    """A column's drum on its side."""
    s = kit.Shape(name, seed).use(kit.hue(P.LIME_PLAIN, second=P.LIME_DARK, worn=0.5, vary=0.05, grain=12))
    a, b, c = on(x, y)
    q = r / 100
    s.move((a, b, c + q * 0.86), (math.pi / 2, 0, turn))
    n = 48
    ring = lambda k, z: [(k * q * (1 - 0.055 * (0.5 - 0.5 * math.cos(i * 12 * math.tau / n))) * math.cos(i * math.tau / n), k * q * (1 - 0.055 * (0.5 - 0.5 * math.cos(i * 12 * math.tau / n))) * math.sin(i * math.tau / n), z) for i in range(n + 1)]
    h = long / 200
    s.sheet([ring(0.02, -h), ring(0.9, -h), ring(1, -h + 0.04), ring(1, h - 0.04), ring(0.9, h), ring(0.02, h)])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ruins():
    """Drums, stumps and blocks that lie where they fell, amber among them."""
    r = np.random.default_rng(31)
    for k, (x, y, q, long, turn) in enumerate(((230, 1040, 25, 60, 0.5), (300, 1066, 25, 46, 1.2), (900, 1052, 28, 74, 1.9), (992, 1030, 27, 50, 0.3), (1420, 1056, 24, 66, 0.9), (-260, 760, 24, 60, 0.7), (1868, 800, 25, 70, 2.3), (-420, 640, 22, 44, 1.5), (600, 1190, 26, 70, 0.2), (1210, 1220, 24, 58, 2.0))):
        lying(f"lying-{k}", x, y, q, long, turn, k)
    for k, (x, y, w, up) in enumerate(((560, 1064, 54, 52), (1240, 1052, 50, 34), (-210, 880, 48, 60), (1800, 900, 50, 78), (-560, 560, 48, 90), (2060, 380, 50, 96), (2140, 420, 50, 54), (60, 1130, 52, 40))):
        low = float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])
        block(f"stump-{k}", drum(x, y, w * 1.25), low + 8, P.OLD, beds(P.OLD), ROUGH, foot=low - 4, seed=7000 + k)
        block(f"stump-{k}-a", drum(x, y - 4, w, 14, 0.09), low + up, P.LIME, beds(P.LIME), ROUGH, foot=low + 4, seed=7100 + k)
    for k in range(60):
        side = k % 3
        x = float(r.uniform(-60, 1660)) if side == 0 else 800 + (-1 if side == 1 else 1) * float(r.uniform(870, 1090))
        y = 916 + 90 * float(r.random()) ** 1.7 if side == 0 else float(r.uniform(560, 900))
        q = 9 + 22 * float(r.random()) ** 2
        low = float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])
        block(f"fallen-{k}", rounded(x - q * 0.7, y - q * 0.7, x + q * 0.7, y, 0.35, uneven=0.2, seed=k), low + q * 0.62, P.LIME if k % 3 else P.OLD, beds(P.LIME if k % 3 else P.OLD), ROUGH, foot=low - 3, seed=7300 + k)
    for k, (x, y) in enumerate(((150, 1010), (1130, 1008), (1560, 1040), (-190, 620), (1790, 640))):
        low = float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])
        crystals(f"wild-amber-{k}", [(x + dx, y + dy, low - 2, t, lean) for dx, dy, t, lean in ((0, 0, 46, 0.1), (13, 3, 32, 0.45), (-12, 4, 28, -0.4), (5, 7, 18, 0.2))])


def sheep(seed):
    """One of Cragmuff's flock: a round fleece, a dark face, asleep on its knees."""
    s = kit.Shape("sheep", seed)
    wool = kit.hue(P.WOOL, second=P.WOOL_SHADE, grain=8, bump=0.3, worn=0.2, vary=0.03)
    r = s.rnd
    s.use(wool).ball((0, 0, 0.11), 0.145, (1.25, 0.95, 0.85), 3, 0.05)
    for _ in range(26):
        a, up = r.uniform(0, math.tau), r.uniform(-0.1, 1)
        flat = math.sqrt(1 - up * up)
        s.ball((0.165 * flat * math.cos(a), 0.125 * flat * math.sin(a), 0.11 + 0.115 * up), 0.052, n=2, rough=0.06)
    s.use(kit.hue(P.FACE, vary=0.05, worn=0.1)).ball((-0.175, -0.085, 0.145), 0.068, (0.95, 1, 1.08), 3)
    for side in (-1, 1):
        s.ball((-0.175 + side * 0.075, -0.075, 0.165), 0.034, (1.4, 0.6, 0.6), 2)
    s.use(wool).ball((-0.17, -0.06, 0.205), 0.050, (1.1, 0.9, 0.7), 2, 0.08)
    return s.mesh()


def flock():
    """They have the seats to themselves: (x, row) on the seats, and some at grass."""
    from .stands import RISE, SEAT, WALK, WALL
    made = [sheep(k) for k in (1, 2, 3)]
    for k, (x, row) in enumerate(((132, 1), (176, 1), (330, 0), (556, 2), (598, 2), (642, 0), (960, 1), (1004, 1), (1088, 2), (1250, 0), (1296, 2), (1520, 1), (30, 2))):
        kit.stand(made[k % 3], at(x, -3 - WALK - row * SEAT - 11, WALL + (row + 1) * RISE), 0.92 + 0.1 * (k % 2), 0.25 * ((k % 3) - 1), THING, k % 4 == 1)
    for k, (x, y) in enumerate(((-400, 330), (-450, 372), (-372, 402), (2010, 640), (2064, 680), (700, 1130), (764, 1156), (1350, 1140))):
        kit.stand(made[k % 3], on(x, y), 1.25, 0.4 * (k % 3), THING, k % 2 == 1)


def stand():
    mountains.stand()
    aqueduct()
    trees()
    ruins()
    flock()
