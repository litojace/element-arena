"""The small wave's drawing `spent` (wave.py)."""
from .wave import drawn


def build(camera, look_only=False):
    return drawn("spent", camera)
