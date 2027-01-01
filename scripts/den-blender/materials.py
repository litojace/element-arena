"""What more than one den is made of: metal, cloth, and plain paint. A den's
own woods and papers are in its palette.py."""
import comickit  # noqa: F401
import bpy
import kit
from kit import hue


def brass():
    return hue("#e6b550", second="#c98f35", rough=0.32, metal=0.55, mottle=0.08, worn=0.4, vary=0.03)


def iron():
    return hue("#4a3b3c", second="#5d4b49", rough=0.5, metal=0.35, mottle=0.08, worn=0.2, vary=0)


def cloth(colour, deep=None, **how):
    return hue(colour, second=deep, **{"rough": 0.95, "mottle": 0.07, "grain": 60, "bump": 0.12, "worn": 0, "vary": 0, **how})


def plain(colour, **how):
    """Paint, card or plastic, all one colour."""
    return hue(colour, **{"mottle": 0.05, "bump": 0.05, "worn": 0.12, "vary": 0, "rough": 0.7, **how})


def clear_glass(tint="#e9f6f0"):
    """A jar's or a bottle's wall: what lies behind shows through it, less
    toward its sides, where one looks along the glass."""
    name = f"clear glass {tint}"
    if name not in kit.MATERIALS:
        m = kit.MATERIALS[name] = bpy.data.materials.new(name)
        n = kit.Nodes(m)
        facing = n.add("LayerWeight", {"Blend": 0.5}).outputs["Facing"]
        n.set("Base Color", kit.linear(tint))
        n.set("Roughness", 0.08)
        n.set("Alpha", n.ramp(facing, 0.25, 0.85, 0.07, 0.80))
    return kit.MATERIALS[name]
