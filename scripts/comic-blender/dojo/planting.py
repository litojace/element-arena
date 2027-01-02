"""The strip of garden under the deck's edge: raked gravel and moss, azaleas
clipped to low domes, old stones, a palm that leans over the fence."""
import math

import numpy as np

import trailkit  # noqa: F401
import kit
from glass_town import flowers, potted
from kinds import GRASS, GROUND, THING
from kit import Shape, hue
from nature import leafy, leaves, stone

from .views import DECK_END, FENCE, LOW, garden

GREEN = ("#3f7d45", "#5b9a50", "#98c566")
BLOSSOMS = ("#f08fa8", "#f7b6c6", "#fff1ea")
AZALEAS = ((470, 658, 140, 86), (1700, 658, 118, 74), (2474, 660, 96, 60), (3010, 658, 150, 92))
STONES = ((1874, 660, 62, 50), (2330, 660, 84, 82))


def gravel():
    """Its rakes' lines run along the fence, bending a little."""
    _, back, _ = garden(0, FENCE["foot"] - 2)
    s = Shape("raked").use(hue("#e6dcc8", second="#cfc0a8", mottle=0.10, grain=60, bump=0.6, worn=0, vary=0))
    ys = np.arange(DECK_END - 0.3, back + 0.6, 0.035)
    wave = lambda x, y, i: LOW + (0.011 if i % 4 < 2 else -0.005)
    s.sheet([[(x, y + 0.05 * math.sin(x * 0.9), wave(x, y, i)) for x in np.linspace(-14, 14, 90)] for i, y in enumerate(ys)])
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    m, r = Shape("moss", 3).use(hue("#6f9a48", second="#a3c268", mottle=0.2, grain=40, bump=0.9, worn=0, vary=0)), np.random.default_rng(61)
    for x in np.arange(-13, 13, 0.22):
        m.ball((float(x), back - 0.05 - 0.28 * float(r.random()), LOW - 0.01), float(r.uniform(0.16, 0.34)), (1.3, 1.0, 0.16), 2, 0.3)
    kit.stand(m.mesh(), (0, 0, 0), index=GRASS)


def azalea(unit, row, half, tall, seed):
    x, y, k = garden(unit, row)
    s, leaf = Shape("azalea", seed), leaves(GREEN)
    a, h = half * k, tall * k
    s.move((x, y, LOW))
    leafy(s, (0, 0, 0.10 * h), 1, leaf, (a, 0.62 * a, 0.92 * h), 2600, (0.030, 0.052), 0.0)
    r = s.rnd
    for i in range(46):
        turn, up = r.uniform(math.pi, math.tau), r.uniform(0.18, 0.95)
        flat = math.sqrt(1 - up * up)
        out = (flat * math.cos(turn), flat * math.sin(turn), up)
        flowers.blossom(s, (out[0] * a * 1.02, out[1] * 0.62 * a * 1.02, 0.10 * h + out[2] * 0.95 * h), r.uniform(0.038, 0.052), (out[0], out[1] - 0.4, out[2]), BLOSSOMS[i % 3])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def old_stone(unit, row, half, tall, seed):
    x, y, k = garden(unit, row)
    rock = hue("#aaa69c", second="#c9c4b4", moss="#7f9e52", mossy=0.45, mottle=0.24, grain=12, bump=0.7, worn=0.4, vary=0)
    kit.stand(stone("old-stone", seed, rock, 2 * half * k, tall * k), (x, y, LOW), 1.0, 0.2 * seed, THING)


def leaning_palm(unit=1130, tall=452):
    """It stands in the street behind the fence, its pot out of sight."""
    x, y, k = garden(unit, FENCE["foot"])
    potted.stand((x, y + 0.9, LOW), tall * k * 1.28, 0.0, 2, 0.62)


def plant():
    gravel()
    leaning_palm()
    for i, one in enumerate(AZALEAS):
        azalea(*one, i)
    for i, one in enumerate(STONES):
        old_stone(*one, i + 1)
