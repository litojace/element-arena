"""Under it in the Glare, two asleep (shade)."""
import trailkit  # noqa: F401
import bpy
import kit
from mathutils import Vector

from promenade_hours import SHADE

from . import hammock, roofed, stones
from .views import BENCH


def bounce():
    """What the bright stones and the lawn throw back up at the beams."""
    light = bpy.data.lights.new("bounce", "SUN")
    light.energy, light.color, light.angle = 1.25, kit.linear("#ffe2b0")[:3], 1.2
    o = bpy.data.objects.new("bounce", light)
    o.rotation_euler = Vector((0.15, 0.62, 0.77)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def build(camera, look_only=False):
    roofed.stand(False)
    hammock.stand(330, 1010, 392, ("#eed27e", "#fff6e6"))
    hammock.sleeper(696, 466, "#c9a4d8")
    hammock.stand(2590, 3270, 380, ("#e2a3ae", "#fff6e6"))
    hammock.sleeper(2906, 454, "#e5c05e")
    stones.dapples(lambda unit, row: abs(unit - BENCH) < 340 and row < 800)
    SHADE.light()
    bounce()
    return camera
