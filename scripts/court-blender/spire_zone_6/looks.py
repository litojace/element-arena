"""What the sixth zone is built of besides basalt: bronze, iron, and paper with a
candle behind it."""
import courtkit  # noqa: F401
import kit

from .palette import BRONZE, BRONZE_LIT, IRON, IRON_LIT, PAPER, PAPER_LIT


def bronze():
    return kit.hue(BRONZE, second=BRONZE_LIT, rough=0.45, metal=0.12, grain=14, mottle=0.14, bump=0.12, worn=0.5, vary=0)


def iron():
    return kit.hue(IRON, second=IRON_LIT, rough=0.5, metal=0.1, grain=15, mottle=0.14, bump=0.15, worn=0.5, vary=0)


def paper(power=0.75):
    return kit.hue(PAPER, second=PAPER_LIT, rough=0.7, glow=power, grain=6, mottle=0.22, worn=0, vary=0)
