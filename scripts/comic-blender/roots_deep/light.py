"""How a place under the ground is lit: one small warm light low over its
floor, and the soft rest."""
import bpy
import kit
from roots_hours import DARK

EVEN = 2.0   # how far round the light the floor is lit alike


def even(lamp):
    """Lights the floor round it alike, with no burnt spot under it: the glow
    near the light is the comic's own, drawn live. Past EVEN it weakens with
    the distance."""
    lamp.use_nodes = True
    t = lamp.node_tree
    way, near, falls = (t.nodes.new("ShaderNode" + k) for k in ("LightPath", "Math", "LightFalloff"))
    near.operation, near.inputs[1].default_value = "MINIMUM", EVEN
    t.links.new(way.outputs["Ray Length"], near.inputs[0])
    t.links.new(near.outputs[0], falls.inputs["Strength"])
    t.links.new(falls.outputs["Constant"], next(n for n in t.nodes if n.type == "EMISSION").inputs["Strength"])


def spared(light, things):
    """These take nothing from the light: what hangs before it, its back to it."""
    others = light.light_linking.receiver_collection = bpy.data.collections.new("spared")
    for o in things:
        others.objects.link(o)
    for o in others.collection_objects:
        o.light_linking.link_state = "EXCLUDE"


def one_light(x, y, z, power, throws=False, spares=()):
    """The light, warm and low. Without its shadows the picture can lie under
    a panel that turns the light down; with them (`throws`) it says what those
    shadows darken (lamplight.py SHADE). `spares`: see spared."""
    lamp = bpy.data.lights.new("floor-light", "POINT")
    lamp.energy, lamp.color, lamp.shadow_soft_size, lamp.use_shadow = power, kit.linear("#ffe2bb")[:3], 0.10, throws
    even(lamp)
    o = bpy.data.objects.new("floor-light", lamp)
    o.location = (x, y, z)
    bpy.context.scene.collection.objects.link(o)
    if spares:
        spared(o, spares)
    DARK.light()
    bpy.data.objects["sun"].data.use_shadow = False             # it only stands for the glow in the air
