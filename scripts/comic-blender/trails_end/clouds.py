"""The cotton clouds that drift over the far picture: the trail map's own."""
import trailkit  # noqa: F401
import kit
import model
from camera import FAR
from clouds import cloud

# Each: across and down the picture, how wide (in the kit's units, 100 of the
# picture's), how many puffs, how flat.
CLOUDS = ((300, 205, 3.0, 26, 0.62), (985, 120, 3.7, 30, 0.60), (1560, 268, 2.0, 16, 0.6), (2190, 170, 3.9, 32, 0.62), (2760, 290, 2.1, 16, 0.55), (3370, 135, 3.3, 28, 0.62))


class Flat:
    """The trail's own camera for a far land, level enough for clouds."""

    def set_up(self, window, scale):
        model.look(FAR, window, scale)


def build(camera, look_only=False):
    for i, (x, row, wide, puffs, flat) in enumerate(CLOUDS):
        cloud(i + 3, x / 100, row, wide, puffs, flat)
    model.sun()
    model.sky()
    kit.bpy.context.scene.cycles.max_bounces = 3
    return Flat()
