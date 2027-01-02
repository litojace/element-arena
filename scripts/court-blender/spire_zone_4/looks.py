"""What the fourth zone is built of besides its marble: gold and night-blue enamel."""
import courtkit  # noqa: F401
import kit

from .palette import ENAMEL, ENAMEL_LIT, GOLD, GOLD_LIT


def gold():
    return kit.hue(GOLD, second=GOLD_LIT, rough=0.45, metal=0.08, grain=14, mottle=0.08, bump=0.08, worn=0.4, vary=0)


def enamel():
    return kit.hue(ENAMEL, second=ENAMEL_LIT, rough=0.35, grain=12, mottle=0.12, bump=0.06, worn=0.25, vary=0)
