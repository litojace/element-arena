"""The soup kitchen at sundown (hearthhollow-kitchen): the sunset stands in its
windows and its open door; the room's own light comes from our side, high on
the left, as everywhere in the village."""
import bpy
import kit
import model
from mathutils import Vector

from . import fireplace, goods, outside, wall
from .views import DOOR_LIGHT


def through_the_door():
    """The evening that falls in over the sill."""
    at, to = DOOR_LIGHT
    light = bpy.data.lights.new("doorway", "AREA")
    light.energy, light.size, light.color = 110, 0.9, kit.linear("#ffa860")[:3]
    o = bpy.data.objects.new("doorway", light)
    o.location, o.rotation_euler = at, (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_glossy = False
    bpy.context.scene.collection.objects.link(o)


def build(camera, look_only=False):
    wall.stand()
    fireplace.stand()
    goods.stand()
    outside.stand()
    model.sun(way=(0.50, 0.62, -0.60), energy=2.7, colour="#ffe2c4", angle=0.10)
    model.sky("#c4b4cc", 0.95)
    through_the_door()
    return camera
