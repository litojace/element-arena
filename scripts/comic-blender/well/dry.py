"""The dry well, in the morning sun."""
import trailkit  # noqa: F401
import model

from . import place


def build(camera, look_only=False):
    place.build()
    model.sun()
    model.sky()
    return camera
