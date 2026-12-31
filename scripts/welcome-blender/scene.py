"""The whole ship in one scene, each picture's things kept by its name, so
that one is seen while the others still lay their shade and their colour."""
import math
from dataclasses import replace

import comickit  # noqa: F401
import bpy
import kit
from aboard import balloon, crew, hull, rigging, stations, treasure
from floating_stones import stone
from heights_hours import SUNRISE
from kinds import PAVING

# Chapter 4's sun, but where this sky shows it: low behind the ship, to the
# right, so every shade falls to the left and toward us.
_, *REST = SUNRISE.sun
# The sky's own light is lower than there, for a deeper shade on the boards.
DAWN = replace(SUNRISE, sun=((-0.74, -0.42, -0.52), *REST), fill=(SUNRISE.fill[0], 0.52))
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


def cleared():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)


def overhead():
    """The balloon in place of the ship: over the deck it would take the low
    sun that slips in under it."""
    cleared()
    things = {name: _kept(build) for name, build in balloon.PARTS.items()}
    lights()
    return things


def morning(strong, colour):
    """The bright sky behind us, on all that faces us: so wide that it lays
    no shadow of its own beside the sun's. The boards do without it: it would
    wash the sun's shade off them."""
    light = bpy.data.lights.new("morning", "SUN")
    light.energy, light.color, light.angle = strong, kit.linear(colour)[:3], 2.4
    o = bpy.data.objects.new("morning", light)
    o.rotation_euler = (math.radians(86), 0, 0)
    bpy.context.scene.collection.objects.link(o)
    # Named by what it leaves out: the pennant's cloth is made anew for each
    # frame, after this.
    boards = bpy.data.collections.new("boards")
    for thing in bpy.data.objects:
        if thing.type == "MESH" and thing.pass_index == PAVING:
            boards.objects.link(thing)
    for one in boards.collection_objects:
        one.light_linking.link_state = "EXCLUDE"
    o.light_linking.receiver_collection = boards


def lights():
    stone.cloud_light(0.7, "#fbe0d8")
    morning(2.05, "#ffe4e0")
    DAWN.light()


def show(things, name):
    """The camera sees this picture's things alone."""
    for whose, objects in things.items():
        for o in objects:
            o.visible_camera = whose == name
