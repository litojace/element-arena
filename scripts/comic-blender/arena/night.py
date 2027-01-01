"""The arena on the night of the cliffhanger: the moon, out of the picture to the west."""
import trailkit  # noqa: F401
import model

from . import bowl
from .plan import WAY


def build(camera, look_only=False):
    bowl.build(camera)
    model.sun(way=WAY, energy=1.5, colour="#b9c8ff", angle=0.06)
    model.sky("#7384d8", 0.46)
    return camera
