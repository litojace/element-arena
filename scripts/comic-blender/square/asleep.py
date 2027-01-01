"""The same square asleep: every door and shutter shut."""
from .village import build_square


def build(camera, look_only=False):
    return build_square(camera, look_only, awake=False)
