"""The Lantern Yard from inside its gate, every lamp out (gardens-yard)."""

from . import court, lamps


def build(camera, look_only=False):
    court.court()
    lamps.stand(False)
    return camera
