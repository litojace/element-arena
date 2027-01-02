"""The screen's bars gone dark, and nothing else (coilworks-floor-hush): laid
over them when the band stops."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from kinds import THING
from kit import Shape

from . import rig, stage


def build(camera, look_only=False):
    s = Shape("hushed-bars", 1)
    stage.screen(s, rig.hushed)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    STORM.light()
    return camera
