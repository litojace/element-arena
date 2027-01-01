"""The boat's far side, its boards and its benches."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from . import boat


def build(camera, look_only=False):
    s = Shape("boat-far", 3)
    boat.planks(s, "far")
    boat.bottom(s)
    boat.gunwale(s, "far")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    boat.night()
    return boat.E.camera
