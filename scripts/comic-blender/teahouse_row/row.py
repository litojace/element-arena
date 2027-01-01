"""The street, every lamp out (gardens-row)."""
from .street import night


def build(camera, look_only=False):
    night()
    return camera
