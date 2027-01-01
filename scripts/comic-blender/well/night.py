"""The brimming well by night."""
import trailkit  # noqa: F401
import model

from . import place


def build(camera, look_only=False):
    place.build(sea="night")
    model.sun(way=(0.60, 0.30, -0.66), energy=1.0, colour="#b9c8ff", angle=0.06)
    model.sky("#7384d8", 0.34)
    return camera
