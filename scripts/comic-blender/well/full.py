"""The same well the next morning, brimming with the sea."""
import trailkit  # noqa: F401
import model

from . import place


def build(camera, look_only=False):
    place.build(sea_in=True)
    model.sun()
    model.sky()
    return camera
