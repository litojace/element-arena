"""The whole ship in one scene, each picture's things kept by its name, so
that one is seen while the others still lay their shade and their colour."""
import math

import comickit  # noqa: F401
import bpy
import kit
from aboard import balloon, crew, hull, rigging, stations, treasure
from floating_stones import stone
from heights_hours import SUNRISE

PARTS = {**hull.PARTS, **rigging.PARTS, **stations.PARTS, **treasure.PARTS}


def _kept(build):
    before = set(bpy.data.objects)
    build()
    return [o for o in set(bpy.data.objects) - before if o.type == "MESH"]


def aboard(layout):
    """Every thing on the ship, by the picture it belongs to."""
    things = {name: _kept(build) for name, build in PARTS.items()}
    for build in rigging.ABOARD:
        things["ship"] += _kept(build)
    things[""] = _kept(lambda: crew.stands(layout["crew"]))
    lights()
    return things


def overhead():
    """The balloon in place of the ship: over the deck it would take the low
    sun that slips in under it."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    things = {name: _kept(build) for name, build in balloon.PARTS.items()}
    lights()
    return things


def morning(strong, colour):
    """The bright sky behind us, on all that faces us: so wide that it lays
    no shadow of its own beside the sun's."""
    light = bpy.data.lights.new("morning", "SUN")
    light.energy, light.color, light.angle = strong, kit.linear(colour)[:3], 2.4
    o = bpy.data.objects.new("morning", light)
    o.rotation_euler = (math.radians(86), 0, 0)
    bpy.context.scene.collection.objects.link(o)


def lights():
    stone.cloud_light(0.7, "#fbe0d8")
    morning(1.7, "#ffe4e0")
    SUNRISE.light()


def show(things, name):
    """The camera sees this picture's things alone."""
    for whose, objects in things.items():
        for o in objects:
            o.visible_camera = whose == name
