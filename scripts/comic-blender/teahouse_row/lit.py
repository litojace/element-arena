"""Every lamp in the row burning: only what they add is shipped
(gardens-row-lit; lamplight.py)."""
from .street import night


def build(camera, look_only=False):
    night(lambda kind, i, j: True)
    return camera
