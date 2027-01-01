"""The arena on the day of the fight: Trail's End's own light."""
import trailkit  # noqa: F401
import model

from . import bowl
from .plan import WAY


def build(camera, look_only=False):
    bowl.build(camera)
    model.sun(way=WAY)
    model.sky()
    return camera
