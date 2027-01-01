"""The boat's near side, down to where the lake cuts it."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from . import boat


def build(camera, look_only=False):
    s = Shape("boat-near", 4)
    boat.planks(s, "near")
    boat.gunwale(s, "near")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    boat.night()
    return boat.E.camera
