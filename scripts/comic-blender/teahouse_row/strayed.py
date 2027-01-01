"""The street with what the copies have moved: only that is shipped
(gardens-row-strays; lamplight.py)."""
from . import strays
from .street import night


def build(camera, look_only=False):
    strays.place()
    night(gap=strays.OPEN)
    return camera
