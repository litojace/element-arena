"""How a place under the ground is lit: one small warm light low over its
floor, and the soft rest."""
import bpy
import kit
from roots_hours import DARK


def one_light(x, y, z, power, throws=False):
    """The light, warm and low. Without its shadows the picture can lie under
    a panel that turns the light down; with them (`throws`) it says what those
    shadows darken (lamplight.py SHADE)."""
    lamp = bpy.data.lights.new("floor-light", "POINT")
    lamp.energy, lamp.color, lamp.shadow_soft_size, lamp.use_shadow = power, kit.linear("#ffd6a6")[:3], 0.10, throws
    o = bpy.data.objects.new("floor-light", lamp)
    o.location = (x, y, z)
    bpy.context.scene.collection.objects.link(o)
    DARK.light()
    bpy.data.objects["sun"].data.use_shadow = False             # it only stands for the glow in the air
