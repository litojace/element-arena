"""The day the seed was planted, a hundred years ago (roots-hall-then)."""
from . import place


def build(camera, look_only=False):
    place.build(throws=True, now=False)
    return camera
