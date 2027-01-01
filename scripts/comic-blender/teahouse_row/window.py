"""One screen burning in the dark street, Wick's: the third house's right
(gardens-row-window; lamplight.py)."""
from .street import night


def build(camera, look_only=False):
    night(lambda kind, i, j: (kind, i, j) == ("s", 2, 2))
    return camera
