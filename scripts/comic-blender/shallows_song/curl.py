"""The small wave's drawing `curl` (wave.py)."""
from .wave import drawn


def build(camera, look_only=False):
    return drawn("curl", camera)
