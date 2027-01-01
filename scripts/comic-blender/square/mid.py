"""Pillarfoot's square on a morning: doors and shutters open."""
from .village import build_square


def build(camera, look_only=False):
    return build_square(camera, look_only, awake=True)
