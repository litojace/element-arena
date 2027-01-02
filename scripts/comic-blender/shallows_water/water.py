"""What the breaker is made of: water that takes each point's own colour, lets
the light through a little, and may thin out to nothing."""
import numpy as np

import trailkit  # noqa: F401
import kit
from kinds import WATER
from noise import to_linear


def material(name, *, rough=0.38, through=0.12, glow=0.10):
    """`through`: how much light goes into it; `glow`: how much of its colour
    it keeps in its own shade, as water lit from behind does."""
    if name in kit.MATERIALS:
        return kit.MATERIALS[name]
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint")
    n.set("Base Color", tint.outputs[0])
    n.set("Alpha", tint.outputs["Alpha"])
    n.set("Emission Color", tint.outputs[0])
    n.set("Emission Strength", glow)
    n.set("Roughness", rough)
    n.set("Specular IOR Level", 0.25)
    n.set("Subsurface Weight", through)
    n.set("Subsurface Radius", (0.04, 0.07, 0.06))
    kit.MATERIALS[name] = m
    return m


def stand(name, points, faces, colour, cover=None, **look):
    """A mesh of water: points (n, 3), each one's colour and how much it hides."""
    cover = np.ones(len(points)) if cover is None else cover
    tint = np.column_stack([to_linear(np.clip(colour, 0, 1)), np.clip(cover, 0, 1)])
    return kit.stand(kit.raw_mesh(name, points, faces, material(name, **look), tint), (0, 0, 0), index=WATER)
