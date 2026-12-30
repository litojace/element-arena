"""The rainbow the Glare had swallowed, back over the Atrium."""
import math

import kit
from kinds import GLASS

from . import palette as P


def _light(inner, outer, rise):
    """Bands of coloured light, soft at both edges and at the feet."""
    m = kit.D.materials.new("rainbow")
    n = kit.Nodes(m)
    at = n.add("SeparateXYZ", {0: n.add("TexCoord").outputs["Object"]})
    r = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", at.outputs[0], at.outputs[0]), n.math("MULTIPLY", at.outputs[2], at.outputs[2])))
    across = n.ramp(r, inner, outer, 0, 1)
    bands = n.add("ValToRGB", {0: across})
    stops = bands.color_ramp.elements
    stops.remove(stops[1])
    for i, colour in enumerate(P.RAINBOW[::-1]):  # violet inside, red outside
        place = 0.10 + 0.80 * i / (len(P.RAINBOW) - 1)
        stop = stops.new(place) if i else stops[0]
        stop.position, stop.color = place, kit.linear(colour)
    edge = n.math("MULTIPLY", n.ramp(across, 0.0, 0.16, 0, 1), n.ramp(across, 1.0, 0.84, 0, 1))
    foot = n.ramp(at.outputs[2], 0.0, rise, 0.0, 1)
    n.set("Base Color", (0, 0, 0, 1))
    n.set("Specular IOR Level", 0.0)
    n.set("Emission Color", bands.outputs[0])
    n.set("Emission Strength", 0.85)
    n.set("Alpha", n.math("MULTIPLY", n.math("MULTIPLY", edge, foot), 0.62))
    return m


def rainbow(at, outer, thick, squash=0.96):
    s = kit.Shape("rainbow")
    s.use(_light(outer - thick, outer, 1.1))
    s.sheet([[(k * math.cos(a), 0, k * math.sin(a)) for a in [math.pi * i / 90 for i in range(91)]] for k in (outer - thick, outer)])
    kit.stand(s.mesh(), at, (1, 1, squash), index=GLASS).visible_shadow = False
