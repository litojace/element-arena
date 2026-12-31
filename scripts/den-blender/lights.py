"""Lights as wide as a sky, for a room lit softly."""
import comickit  # noqa: F401
import bpy
import kit
from mathutils import Vector


def wide(name, way, energy, colour, angle, blocks=None, only=None):
    """It shines the way `way`. `blocks`: what doesn't stand in its way;
    `only`: what it falls on."""
    light = bpy.data.lights.new(name, "SUN")
    light.energy, light.color, light.angle = energy, kit.linear(colour)[:3], angle
    o = bpy.data.objects.new(name, light)
    o.rotation_euler = Vector(way).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)
    o.visible_glossy = False
    if blocks is not None:
        c = bpy.data.collections.new(name + "-lets-through")
        for thing in blocks:
            c.objects.link(thing)
        for one in c.collection_objects:
            one.light_linking.link_state = "EXCLUDE"
        o.light_linking.blocker_collection = c
    if only is not None:
        c = bpy.data.collections.new(name + "-falls-on")
        for thing in only:
            c.objects.link(thing)
        o.light_linking.receiver_collection = c
    return o
