"""Morning in the Clubhouse: the sun comes in at the window, from the upper
left, and lies on the floor; the room's own light comes from behind us on the
same side, wide and soft."""
import math

import comickit  # noqa: F401
import bpy
import kit
import model
from mathutils import Vector

ACROSS, LOW = math.radians(30), math.radians(24)
SUN_WAY = (math.sin(ACROSS) * math.cos(LOW), -math.cos(ACROSS) * math.cos(LOW), -math.sin(LOW))


def _wide(name, way, energy, colour, angle, blocks=None, only=None):
    """A light as wide as a sky. `blocks`: what doesn't stand in its way;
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


def morning():
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    model.sun(way=SUN_WAY, energy=21.0, colour="#ffe0a8", angle=0.03)
    bpy.data.objects["sun"].visible_glossy = False
    _wide("room", (0.50, 0.72, -0.48), 2.55, "#fff6ec", 0.50, blocks=overhead)
    _wide("bounce", (0.10, 0.55, 0.80), 1.9, "#e2ecf6", 1.2, blocks=[o for o in bpy.data.objects if o.name not in [c.name for c in overhead]], only=overhead)
    model.sky("#efeaf6", 0.80)
