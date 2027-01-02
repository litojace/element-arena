"""The same with its four posts burning: only
what that adds is shipped, over the unlit one (lamplight.py)."""
from gardens.yard_lantern import BURNING

from . import court, lamps


def build(camera, look_only=False):
    court.court()
    lamps.stand([BURNING] * 4)
    lamps.kindle()
    return camera
