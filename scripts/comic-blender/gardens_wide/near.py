"""The lamps by the water burning; only what they add is shipped (lamplight.py)."""
from .garden import night


def build(camera, look_only=False):
    night("near")
    return camera
