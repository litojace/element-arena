"""What the fifth zone is built of besides its stone: gold, pale marble, cedar and still water."""
import courtkit  # noqa: F401
import kit

from .palette import CEDAR, CEDAR_DARK, GOLD, GOLD_LIT, WATER, WATER_LIT


def gold():
    return kit.hue(GOLD, second=GOLD_LIT, rough=0.45, metal=0.08, grain=14, mottle=0.08, bump=0.08, worn=0.4, vary=0)


def marble():
    return kit.hue("#fff4e0", second="#efdcba", grain=12, mottle=0.06, bump=0.20, worn=0.3, vary=0)


def shaded():
    """The same stone's other side, away from the sun."""
    return kit.hue("#94744f", second="#7d5f3f", grain=12, mottle=0.08, bump=0.20, worn=0.2, vary=0)


def cedar(n=0):
    return kit.hue((CEDAR, CEDAR_DARK)[n % 2], second=CEDAR_DARK, grain=16, mottle=0.16, bump=0.25, worn=0.3, vary=0)


def water():
    return kit.hue(WATER, second=WATER_LIT, rough=0.15, grain=3, mottle=0.10, bump=0.03, worn=0, vary=0)
