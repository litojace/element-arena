"""Sweet Kitchen: a marble counter in a sunny kitchen, seen from as small as a
champion. Behind it a mint-tiled wall with shelves, cupboards and a window;
oak to its sides; toward us the cupboards below it and the floor."""
import bpy
import courtkit  # noqa: F401
from light import Light

from . import backsplash, beside, cupboards, finds, front, room_light, stove, window
from .treats import cover  # noqa: F401
from .marble import lie  # noqa: F401

LIGHT = Light(sun=1.95, sun_colour="#fff3dd", sky=0.80, sky_colour="#d9dbe9", front=0.80, front_colour="#ffeedd")


def polished():
    """The stone takes a little shine: what stands on it shows in it, faintly."""
    shader = bpy.data.materials["court-ground"].node_tree.nodes["Principled BSDF"]
    shader.inputs["Roughness"].default_value = 0.22
    shader.inputs["Specular IOR Level"].default_value = 0.40


def stand_round(layout, part):
    polished()
    if part != "cover":
        finds.strewn()
        room_light.shine()
        backsplash.wall()
        below = set(bpy.context.scene.objects)
        backsplash.hang()
        cupboards.stand()
        window.stand()
        room_light.let_sun_past(set(bpy.context.scene.objects) - below)
        front.stand()
        beside.stand()
    if part in ("dress", "cover"):
        stove.stand(layout["hazards"])

