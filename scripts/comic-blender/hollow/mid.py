"""The cave near us: its floor and the great amber at its sides."""
from . import cave


def build(camera, look_only=False):
    cave.build(near=True)
    return camera
