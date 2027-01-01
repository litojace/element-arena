"""Every lamp out (gardens-wide)."""
from .garden import night


def build(camera, look_only=False):
    night()
    return camera
