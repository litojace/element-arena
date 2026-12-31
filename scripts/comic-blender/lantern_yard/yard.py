"""The Lantern Yard from inside its gate, every lamp out (gardens-yard)."""
from gardens_moon import moonlight

from . import court, lamps


def build(camera, look_only=False):
    court.court()
    lamps.stand(False)
    moonlight()
    return camera
