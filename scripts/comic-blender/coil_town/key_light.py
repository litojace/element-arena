"""A soft lamp of its own for one thing seen close: bright metal needs
something to show. It is never in the picture itself."""
import trailkit  # noqa: F401
import bpy
import kit
from mathutils import Vector


def stand(at, side, power, colour="#e6eeff", wide=1.0):
    """`at`: the middle of what it lights; `side`: where it hangs from there."""
    light = bpy.data.lights.new("key", "AREA")
    light.shape, light.size, light.size_y = "RECTANGLE", wide, wide * 2.2
    light.energy, light.color = power, kit.linear(colour)[:3]
    o = bpy.data.objects.new("key", light)
    o.location = Vector(at) + Vector(side)
    o.rotation_euler = (-Vector(side)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    bpy.context.scene.collection.objects.link(o)
