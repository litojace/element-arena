"""The Coliseum with its great gate down (only its box is shipped)."""
from . import far


def build(camera, look_only=False):
    return far.build(camera, look_only, also=None)
