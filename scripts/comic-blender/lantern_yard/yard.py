"""The Lantern Yard from inside its gate, every lamp out (gardens-yard)."""
from gardens.yard_lantern import OUT

from . import court, lamps


def build(camera, look_only=False):
    court.court()
    lamps.stand([OUT] * 4)
    return camera
