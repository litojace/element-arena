"""The Lantern Yard's lamps burning; only what they add is shipped (lamplight.py)."""
from .garden import night


def build(camera, look_only=False):
    night("far")
    return camera
