"""The pond: deep blue where the fish fights, green over the sand at your feet,
and on it what stands behind it, broken by small waves."""
import plazakit  # noqa: F401
import kit
from kinds import WATER

from .view import BANK, away

CALM = 0.28  # how steep the far water's waves are, to those where the fish fights


def material(hour):
    m = kit.D.materials.new("pond")
    n = kit.Nodes(m)
    n.tree.nodes.remove(n.shader)
    at = n.add("NewGeometry").outputs["Position"]
    y = n.add("SeparateXYZ", {0: at}).outputs[1]
    # Rows of the picture lie even in one over the distance.
    ramp = n.add("ValToRGB", {0: n.math("DIVIDE", away(1067) * 1.0, y)})
    e = ramp.color_ramp.elements
    while len(e) > 1:
        e.remove(e[-1])
    for i, (row, color) in enumerate(hour.water):
        spot = away(1067) / away(row)
        q = e[0] if i == 0 else e.new(spot)
        q.position, q.color = spot, kit.linear(color)
    drift = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": at, "Scale": (1.2, 2.2, 0)}).outputs[0], "Scale": 1.4, "Detail": 3}).outputs[0]
    body = n.blend(ramp.outputs[0], kit.linear(hour.deep), n.ramp(drift, 0.45, 0.75, 0, 0.30))
    # Waves of three sizes: the far water shows the long ones, the near water the small.
    waves = None
    for scale, high in ((2.2, 1.0), (9.0, 0.30), (34.0, 0.085), (120.0, 0.022)):
        w = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": at, "Scale": (scale * 0.45, scale, 0)}).outputs[0], "Scale": 1.0, "Detail": 2.5, "Roughness": 0.5}).outputs[0]
        w = n.math("MULTIPLY", w, high)
        waves = w if waves is None else n.math("ADD", waves, w)
    # Light the small waves gather over the sand at your feet.
    net = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": at, "Scale": (26, 60, 0)}).outputs[0], "Scale": 1.0, "Detail": 2, "Distortion": 0.8}).outputs[0]
    line = n.ramp(n.math("ABSOLUTE", n.math("SUBTRACT", net, 0.5)), 0.05, 0.0, 0, hour.net[1])
    body = n.blend(body, kit.linear(hour.net[0]), n.math("MULTIPLY", line, n.ramp(y, away(1040), away(760), 1.0, 0.0)))
    # Far out a glance takes in many waves at once: what they mirror blurs, but
    # stays under what it mirrors. Steeper, and only the sky's blue is left.
    steep = n.ramp(y, away(560), away(400), 1.0, CALM)
    bump = n.add("Bump", {"Height": waves, "Strength": steep, "Distance": 0.0030}).outputs[0]
    mirror = n.add("BsdfGlossy", {"Roughness": 0.04, "Normal": bump})
    lit = n.add("Emission", {0: body, 1: 0.86})
    # Water mirrors most where it is seen most along it, and little where the
    # fish fights: a cloud's mirror there would hide the line.
    share = n.add("LayerWeight", {"Blend": 0.5, "Normal": bump}).outputs["Fresnel"]
    mix = n.add("MixShader", {0: n.ramp(share, 0.56, 1.0, 0.03, 0.82)})
    n.tree.links.new(lit.outputs[0], mix.inputs[1])
    n.tree.links.new(mirror.outputs[0], mix.inputs[2])
    n.tree.links.new(mix.outputs[0], n.tree.nodes["Material Output"].inputs[0])
    return m


def build(hour):
    s = kit.Shape("pond").use(material(hour))
    s.sheet([[(x, y, 0) for x in (-30, 0, 30)] for y in (0.05, 1, BANK + 0.4)])
    kit.stand(s.mesh(), (0, 0, 0), index=WATER)
