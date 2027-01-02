"""The one leaf that comes down on the heap by itself: the heap's own kind, in
the color of those in the glow, to be seen falling."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from mathutils import Euler
from roots_deep.views import PANEL, world

from . import leaves

UNIT, ROW, AWAY, LONG = 1810, 560, 5.3, 142      # in the middle of pictures.BOX


def build(camera, look_only=False):
    leaf = kit.stand(leaves.leaf(3, 971), world(UNIT, ROW, AWAY), LONG * AWAY / PANEL.focal, index=THING)
    leaf.rotation_mode, leaf.rotation_euler = "XYZ", Euler((1.05, 0.10, -0.06))
    leaves.light()
    return camera
