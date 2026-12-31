"""Lights as wide as a sky, for a room lit softly."""
import comickit  # noqa: F401
import bpy
import kit
import model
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


def evenly(colour="#fbf8f2"):
    """A block-out's light, from the upper left: enough to judge shapes by.
    What is named "ceiling…" lets it in and is lit from below."""
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    wide("room", (0.50, 0.72, -0.48), 2.55, colour, 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.9, "#e2ecf6", 1.2, blocks=[o for o in bpy.data.objects if o not in overhead], only=overhead)
    model.sky("#eef1f6", 0.80)
