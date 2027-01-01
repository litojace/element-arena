"""Light in the street: every lamp's, warm, and the colour of what burns."""
import math

import trailkit  # noqa: F401
import bpy
import kit
from lantern_yard.lamps import glow

WARM = "#ffa24a"


def burn(at, power, size=0.08):
    glow(at, power, WARM, size)


def from_the_street(strong=0.85):
    """The moon stands behind the row: what lights its fronts is the pale
    street before them. Level, so the street itself gets none of it."""
    light = bpy.data.lights.new("street-glow", "SUN")
    light.energy, light.color, light.angle = strong, kit.linear("#a9a4f0")[:3], 1.2
    o = bpy.data.objects.new("street-glow", light)
    o.rotation_euler = (math.radians(84), 0, math.radians(-14))
    bpy.context.scene.collection.objects.link(o)


def amber(k=0.50):
    """Every lamp's own light, turned down until its colour shows."""
    for m in kit.D.materials:
        body = m.node_tree and m.node_tree.nodes.get("Principled BSDF")
        if body and body.inputs["Emission Strength"].default_value > 0.5:
            body.inputs["Emission Strength"].default_value *= k
