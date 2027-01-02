"""The square in the evening (fountain-square)."""
from plaza_hours import EVENING

from . import square


def build(camera, look_only=False):
    square.stand(True, look_only)
    EVENING.light()
    return camera
