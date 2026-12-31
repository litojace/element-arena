"""Lamps: what glows, and the light it throws on the things round it."""
import bpy
from mathutils import Vector

import kit
from kinds import FIRE, GLASS, LAMP

# From this much glow on, a thing is a lamp to the painter (paint.py, bloom).
SHINES = 0.5
# All the lamps of a land together, brighter or dimmer.
GAIN = 2.4


def light(at, power, colour="#ffab30", size=0.06):
    """A small light in the air; `power` in watts: 5 lights a circle about a
    unit wide."""
    lamp = bpy.data.lights.new("lamp", "POINT")
    lamp.energy, lamp.color, lamp.shadow_soft_size = power, kit.linear(colour)[:3], size
    o = bpy.data.objects.new("lamp", lamp)
    o.location = at
    bpy.context.scene.collection.objects.link(o)


def light_props(placements, foot, lamps):
    """`lamps` says where each kind of prop has its flames: (x, y, z) at size
    1, power, and maybe a colour. GAIN is over them all."""
    for p in placements:
        for (x, y, z), *how in lamps.get(p["kind"], ()):
            side = -1 if p["flip"] else 1
            at = Vector(foot(p)) + Vector((side * x, y, z)) * p["k"]
            light(at, how[0] * GAIN * p["k"] ** 2, *how[1:])


def kindle():
    """Tells the painter which things shine: those wearing a glowing material.
    Glass, fire and light in the air stay what they are: no pen goes round them."""
    glows = {m for m in bpy.data.materials if m.node_tree and any(n.type == "BSDF_PRINCIPLED" and n.inputs["Emission Strength"].default_value >= SHINES for n in m.node_tree.nodes)}
    for o in bpy.context.scene.objects:
        if o.type == "MESH" and o.pass_index not in (GLASS, FIRE) and any(m in glows for m in o.data.materials):
            o.pass_index = LAMP
