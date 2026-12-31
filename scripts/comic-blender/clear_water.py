"""Water one sees through: a thin run down some stones, a bubble's skin."""
import trailkit  # noqa: F401
import kit


def thin_water(glow=0.30):
    """How much of it shows, its colors' fourth says. `glow` is the light that
    comes through it, so that it stays clear in the shade."""
    m = kit.D.materials.new("thin-water")
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint")
    n.set("Base Color", tint.outputs["Color"])
    n.set("Emission Color", tint.outputs["Color"])
    n.set("Emission Strength", glow)
    n.set("Alpha", tint.outputs["Alpha"])
    n.set("Roughness", 0.12)
    n.set("Specular IOR Level", 0.6)
    return m
