"""What the sixth zone is built of besides basalt: bronze, iron, coals, and paper
with a candle behind it."""
import courtkit  # noqa: F401
import kit
import numpy as np
from built import at

from .palette import BRONZE, BRONZE_LIT, CINDER, EMBER, EMBER_LIT, IRON, IRON_LIT, PAPER, PAPER_LIT


def bronze():
    return kit.hue(BRONZE, second=BRONZE_LIT, rough=0.45, metal=0.12, grain=14, mottle=0.14, bump=0.12, worn=0.5, vary=0)


def iron():
    return kit.hue(IRON, second=IRON_LIT, rough=0.5, metal=0.1, grain=15, mottle=0.14, bump=0.15, worn=0.5, vary=0)


def paper(power=0.75):
    return kit.hue(PAPER, second=PAPER_LIT, rough=0.7, glow=power, grain=6, mottle=0.22, worn=0, vary=0)


def coal(lit=True):
    if not lit:
        return kit.hue(CINDER, second=EMBER, rough=0.9, grain=22, mottle=0.18, bump=0.3, worn=0.2, vary=0)
    return kit.hue(EMBER, second=EMBER_LIT, rough=0.8, glow=0.22, grain=22, mottle=0.45, worn=0, vary=0)


def coals(s, x0, x1, back, front, up, r, seed):
    """A bed of coals: two in five have gone out."""
    chance = np.random.default_rng(seed)
    for k in range(max(1, round((x1 - x0) / (r * 1.5)))):
        for j in range(max(1, round((front - back) / (r * 1.5)))):
            a, b = x0 + r * (0.8 + 1.5 * k), back + r * (0.8 + 1.5 * j)
            s.use(coal(chance.random() > 0.4)).ball(at(min(a, x1 - r * 0.8), min(b, front - r * 0.8), up + float(chance.uniform(-0.2, 0.35)) * r), r / 100 * float(chance.uniform(0.85, 1.15)), n=1)
