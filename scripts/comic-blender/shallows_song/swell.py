"""The small wave's drawing `swell` (wave.py)."""
from .wave import drawn


def build(camera, look_only=False):
    return drawn("swell", camera)
