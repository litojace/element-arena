"""What the court's things are made of: one painter's skin with cold shade in
its creases, snow on what faces up if it lies there; snow; glacier ice."""
from zlib import crc32

import courtkit  # noqa: F401
import bpy
import kit

from . import palette as P

CREASE = "#22365c"   # the blue that gathers where things meet
RIM = "#dfeaf6"      # worn edges


def _made(name, make):
    """One material for each name (kit.start() clears them with the scene)."""
    if name not in bpy.data.materials:
        m = bpy.data.materials.new(name)
        make(kit.Nodes(m))
    return bpy.data.materials[name]


def skin(col, second=None, *, rough=0.85, grain=14.0, mottle=0.14, bump=0.3, worn=0.3, snow=0.0, wood=None, glow=0.0, crease=0.6):
    """`snow`: how readily snow lies on what faces up (0 none, 1 thick).
    `wood`: the axis its grain runs along ("x", "y" or "z")."""
    def make(n):
        tex, geo = n.add("TexCoord").outputs["Object"], n.add("NewGeometry")
        big = n.add("TexNoise", {"Vector": tex, "Scale": 3.0, "Detail": 4}).outputs[0]
        fine = n.add("TexNoise", {"Vector": tex, "Scale": grain, "Detail": 4}).outputs[0]
        colour = kit.linear(col)
        height = fine
        if wood:
            along = {a: (1.2 if a == wood else 11) for a in "xyz"}
            line = n.add("Mapping", {"Vector": tex, "Scale": tuple(along[a] for a in "xyz")}).outputs[0]
            height = n.add("TexNoise", {"Vector": line, "Scale": 3.0, "Detail": 5, "Distortion": 0.6}).outputs[0]
            colour = n.blend(colour, kit.linear(second), n.ramp(height, 0.45, 0.68, 0, 0.85))
        elif second:
            colour = n.blend(colour, kit.linear(second), n.ramp(big, 0.40, 0.62, 0, 1))
        colour = n.add("HueSaturation", {"Color": colour, "Value": n.ramp(fine, 0.3, 0.7, 1 - mottle, 1 + mottle)}).outputs[0]
        if worn:
            bevel = n.add("Bevel", {"Radius": 0.016}, samples=4).outputs[0]
            flat = n.add("VectorMath", {0: bevel, 1: geo.outputs["Normal"]}, operation="DOT_PRODUCT").outputs["Value"]
            colour = n.blend(colour, kit.linear(RIM), n.ramp(flat, 0.985, 0.86, 0, worn))
        ao = n.add("AmbientOcclusion", {"Distance": 0.20}, samples=6).outputs["AO"]
        colour = n.blend(colour, kit.linear(CREASE), n.ramp(ao, 0.75, 0.15, 0, crease))
        if snow:
            up = n.add("SeparateXYZ", {0: geo.outputs["Normal"]}).outputs[2]
            lies = n.math("ADD", up, n.math("MULTIPLY", n.math("SUBTRACT", fine, 0.5), 0.9))
            colour = n.blend(colour, kit.linear(P.CAP), n.ramp(lies, 1.06 - 0.5 * snow, 1.18 - 0.5 * snow, 0, 1))
        n.set("Base Color", colour)
        n.set("Normal", n.add("Bump", {"Height": height, "Strength": bump, "Distance": 0.02}).outputs[0])
        n.set("Roughness", rough)
        n.set("Specular IOR Level", 0.2)
        if glow:
            n.set("Emission Color", kit.linear(col))
            n.set("Emission Strength", glow)
    how = (col, second, rough, grain, mottle, bump, worn, snow, wood, glow, crease)
    return _made(f"skin {col} {crc32(repr(how).encode()):08x}", make)


def _snowy(tinted):
    def make(n):
        at = n.add("NewGeometry").outputs["Position"]
        grain = n.add("TexNoise", {"Vector": at, "Scale": 26, "Detail": 4}).outputs[0]
        soft = n.add("TexNoise", {"Vector": at, "Scale": 5, "Detail": 3}).outputs[0]
        colour = n.add("Attribute", attribute_name="tint").outputs[0] if tinted else kit.linear(P.CAP)
        colour = n.add("HueSaturation", {"Color": colour, "Value": n.ramp(grain, 0.3, 0.7, 0.975, 1.025)}).outputs[0]
        ao = n.add("AmbientOcclusion", {"Distance": 0.40 if tinted else 0.16}, samples=8).outputs["AO"]
        # Snow's own shade is blue: light comes through it.
        n.set("Base Color", n.blend(colour, kit.linear("#4a6aa4" if tinted else "#6f92cc"), n.ramp(ao, 0.85, 0.25, 0, 0.60)))
        n.set("Normal", n.add("Bump", {"Height": n.math("ADD", grain, soft), "Strength": 0.10, "Distance": 0.02}).outputs[0])
        n.set("Roughness", 0.95)
        n.set("Specular IOR Level", 0.10)
    return make


def ground():
    """The open snow: each point's own color, blue where things meet."""
    return _made("snow-ground", _snowy(True))


def snow():
    """Snow lying on a thing."""
    return _made("snow-lying", _snowy(False))


def lake():
    """Lake ice: each point's own color, lit a little from below."""
    def make(n):
        tint = n.add("Attribute", attribute_name="tint").outputs[0]
        n.set("Base Color", tint)
        n.set("Roughness", 0.5)
        n.set("Specular IOR Level", 0.15)
        n.set("Emission Color", tint)
        n.set("Emission Strength", 0.10)
    return _made("lake-ice", make)


def glacier():
    """A block of old ice: deep blue low down, pale where light comes through
    its top, white along its broken edges, with cracks and clouds inside."""
    def make(n):
        tex, geo = n.add("TexCoord").outputs["Object"], n.add("NewGeometry")
        high = n.add("SeparateXYZ", {0: geo.outputs["Position"]}).outputs[2]
        side = n.add("SeparateXYZ", {0: geo.outputs["Normal"]})
        cloud = n.add("TexNoise", {"Vector": tex, "Scale": 6, "Detail": 4, "Distortion": 0.8}).outputs[0]
        colour = n.blend(kit.linear(P.GLACIER_DEEP), kit.linear(P.GLACIER), n.ramp(n.math("ADD", high, n.math("MULTIPLY", cloud, 0.35)), 0.10, 0.52, 0, 1))
        colour = n.blend(colour, kit.linear(P.GLACIER_LIT), n.ramp(n.math("ADD", high, n.math("MULTIPLY", cloud, 0.5)), 0.50, 1.10, 0, 0.75))
        # What turns to the sun lets more of it in.
        colour = n.blend(colour, kit.linear(P.GLACIER_LIT), n.ramp(side.outputs[0], -0.15, -0.9, 0, 0.55))
        colour = n.blend(colour, kit.linear(P.ICE_DARK), n.ramp(side.outputs[0], 0.25, 0.9, 0, 0.45))
        colour = n.blend(colour, kit.linear(P.ICE_WHITE), n.ramp(cloud, 0.60, 0.76, 0, 0.35))
        tone = n.add("Attribute", attribute_name="tone", attribute_type="GEOMETRY").outputs["Fac"]
        colour = n.add("HueSaturation", {"Color": colour, "Value": n.ramp(tone, 0, 1, 0.74, 1.22)}).outputs[0]
        # Cracks run through it, and pale clouds of them.
        seam = n.add("TexVoronoi", {"Vector": n.add("Mapping", {"Vector": tex, "Scale": (1.0, 1.0, 0.55), "Rotation": (0.3, 0.5, 0.2)}).outputs[0], "Scale": 5.5, "Randomness": 1.0}, feature="DISTANCE_TO_EDGE").outputs[0]
        some = n.ramp(cloud, 0.44, 0.60, 0, 0.60)
        colour = n.blend(colour, kit.linear(P.ICE_WHITE), n.math("MULTIPLY", n.ramp(seam, 0.030, 0.006, 0, 1), some))
        bevel = n.add("Bevel", {"Radius": 0.018}, samples=6).outputs[0]
        flat = n.add("VectorMath", {0: bevel, 1: geo.outputs["Normal"]}, operation="DOT_PRODUCT").outputs["Value"]
        colour = n.blend(colour, kit.linear(P.ICE_WHITE), n.ramp(flat, 0.985, 0.90, 0, 0.75))
        ao = n.add("AmbientOcclusion", {"Distance": 0.16}, samples=6).outputs["AO"]
        colour = n.blend(colour, kit.linear("#0f4468"), n.ramp(ao, 0.70, 0.15, 0, 0.7))
        n.set("Base Color", colour)
        n.set("Normal", n.add("Bump", {"Height": cloud, "Strength": 0.18, "Distance": 0.03}).outputs[0])
        n.set("Roughness", 0.22)
        n.set("Specular IOR Level", 0.45)
        n.set("Emission Color", colour)
        n.set("Emission Strength", 0.16)
    return _made("glacier", make)
