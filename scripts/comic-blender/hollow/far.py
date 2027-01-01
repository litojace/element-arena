"""The cave's back: its wall, the roof with its stalactites, small far amber."""
from . import cave


def build(camera, look_only=False):
    cave.build(near=False)
    return camera
