"""The day's tuft at the picture's left foot, by the moon."""
from trails_end import near as day

from .light import moonrise


def build(camera, look_only=False):
    day.build(camera, look_only)
    moonrise()
    return camera
