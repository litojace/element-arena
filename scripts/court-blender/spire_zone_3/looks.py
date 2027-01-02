"""What the third zone is built of: glazed tile, plaster, old wood, brass, and
paper with a candle behind it."""
import courtkit  # noqa: F401
import kit

from .palette import BRASS, PAPER, PAPER_LIT, PLASTER, PLASTER_LOW, TILE, TILE_EDGE, TILE_LIT, WOOD, WOOD_DARK


def tile(n=0):
    return kit.hue((TILE, TILE_LIT)[n % 2], second=TILE_LIT, rough=0.45, grain=16, mottle=0.12, bump=0.15, worn=0.35, vary=0.02)


def tile_end():
    return kit.hue(TILE_EDGE, second=TILE_LIT, rough=0.5, grain=16, mottle=0.10, bump=0.1, worn=0.3, vary=0)


def plaster():
    return kit.hue(PLASTER, second=PLASTER_LOW, grain=9, mottle=0.22, bump=0.15, worn=0.15, vary=0)


def wood(n=0):
    return kit.hue((WOOD, WOOD_DARK)[n % 2], second=WOOD_DARK, grain=18, mottle=0.16, bump=0.3, worn=0.3, vary=0)


def brass():
    return kit.hue(BRASS, second="#d9bd84", rough=0.42, metal=0.3, grain=14, mottle=0.1, bump=0.1, worn=0.4, vary=0)


def paper():
    """A round lantern's, its candle lit."""
    return kit.hue(PAPER, second=PAPER_LIT, rough=0.7, glow=1.0, grain=6, mottle=0.22, worn=0, vary=0)


def candle(p, power=0.9):
    """Paper or a pane with a light behind it."""
    return kit.hue(p.crystal, second=p.crystal_lit, rough=0.6, glow=power, mottle=0.10, worn=0, vary=0)
