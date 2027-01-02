"""The Observatory's room at dusk (heights-observatory): what is left of the
evening falls in through the slit, the windows glow."""
import trailkit  # noqa: F401
import bpy
import kit
import model
from mathutils import Vector

from . import shell, telescope, things


def soft_light(at, to, size, power, colour):
    """The sky's own light from the side we look in from."""
    light = bpy.data.lights.new("fill", "AREA")
    light.energy, light.size, light.color = power, size, kit.linear(colour)[:3]
    o = bpy.data.objects.new("fill", light)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_glossy = False
    bpy.context.scene.collection.objects.link(o)


def build(camera, look_only=False):
    shell.stand()
    telescope.stand()
    things.stand()
    model.sun(way=(0.50, -0.62, -0.60), energy=4.2, colour="#ffc6a4", angle=0.05)
    model.sky("#b4aaf4", 1.5)
    soft_light((-1.6, 1.2, 2.6), (0.3, 6.2, 0.5), 2.6, 420, "#d6ccff")
    return camera
