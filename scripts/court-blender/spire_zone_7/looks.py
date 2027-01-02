"""What the seventh zone is built of besides slate: copper, steel, and the white
ceramic that holds a copper wire off the stone."""
import courtkit  # noqa: F401
import kit

from .palette import CERAMIC, CERAMIC_LIT, COPPER, COPPER_LIT, STEEL, STEEL_LIT


def copper():
    return kit.hue(COPPER, second=COPPER_LIT, rough=0.42, metal=0.12, grain=14, mottle=0.14, bump=0.10, worn=0.5, vary=0)


def steel():
    return kit.hue(STEEL, second=STEEL_LIT, rough=0.5, metal=0.1, grain=15, mottle=0.12, bump=0.12, worn=0.5, vary=0)


def ceramic():
    return kit.hue(CERAMIC, second=CERAMIC_LIT, rough=0.3, grain=8, mottle=0.08, bump=0.03, worn=0.3, vary=0)
