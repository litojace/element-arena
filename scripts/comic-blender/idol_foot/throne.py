"""At the idol's own foot in the evening: broken columns to both sides, the
idol on its steps in the middle (shallows-throne)."""
from causeway import Causeway, build_causeway

THRONE = Causeway(
    idol=(1929, 675, 822),
    columns=((590, 664, 510, 5), (888, 627, 152, 2), (1113, 592, 215, 4), (1265, 567, 122, 3),
             (2521, 563, 78, 2), (2671, 597, 290, 5), (2882, 635, 245, 3), (3200, 674, 430, 4)))


def build(camera, look_only=False):
    return build_causeway(camera, THRONE)
