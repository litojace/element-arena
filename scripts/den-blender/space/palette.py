"""The Space Deck's materials: painted hull plates, steel, cream enamel and
gold, and what shines by itself."""
import comickit  # noqa: F401
import bpy
import kit
from kit import hue
from materials import brass, clear_glass, cloth, plain  # noqa: F401

GOLD, HOT, CREAM, MINT, PINK, SKY = "#eab648", "#d8394b", "#f4ecdc", "#6fe0b6", "#ff8fc4", "#7cc8f4"


def hull(i=0):
    colour, deep = (("#76809c", "#6a738f"), ("#707a96", "#646d89"), ("#7d87a3", "#707a96"))[i % 3]
    return hue(colour, second=deep, mottle=0.07, grain=10, bump=0.06, worn=0.20, vary=0, rough=0.6)


def low_hull():
    return hue("#4d5573", second="#434b67", mottle=0.07, grain=10, bump=0.06, worn=0.20, vary=0, rough=0.6)


def overhead(i=0):
    colour, deep = (("#56607f", "#4c5573"), ("#515b7a", "#47506e"))[i % 2]
    return hue(colour, second=deep, mottle=0.06, grain=8, bump=0.05, worn=0.10, vary=0, rough=0.7)


def seam():
    return hue("#2a2f4a", worn=0, vary=0, bump=0, mottle=0.03)


def steel():
    return hue("#b9bfd0", second="#a2a9bd", rough=0.42, metal=0.25, mottle=0.07, bump=0.06, worn=0.25, vary=0)


def dark_steel():
    return hue("#535a74", second="#474e67", rough=0.5, metal=0.25, mottle=0.07, bump=0.06, worn=0.25, vary=0)


def enamel(colour="#fff9ec", deep="#eee4d2"):
    return hue(colour, second=deep, rough=0.35, mottle=0.05, bump=0.03, worn=0.10, vary=0)


def black_glass(colour="#1a1d3a"):
    return hue(colour, rough=0.18, mottle=0.03, bump=0, worn=0, vary=0)


def plate(i=0):
    colour, deep = (("#767b92", "#696e85"), ("#6f748b", "#63687f"), ("#7d8299", "#6f748b"))[i % 3]
    return hue(colour, second=deep, rough=0.55, metal=0.15, mottle=0.10, grain=12, bump=0.12, worn=0.25, vary=0)


def tile(i=0):
    colour, deep = (("#4a5478", "#414a6c"), ("#525d84", "#485276"), ("#6672a0", "#5a6591"))[i % 3]
    return hue(colour, second=deep, rough=0.45, mottle=0.05, bump=0.04, worn=0.22, vary=0)


def shining(colour, much=1.0):
    return hue(colour, glow=much, worn=0, vary=0, mottle=0, bump=0)


def leaf(i=0):
    colour, deep = (("#5db062", "#4b9755"), ("#7cc46e", "#67ad60"))[i % 2]
    return hue(colour, second=deep, mottle=0.12, grain=12, bump=0.1, worn=0.05, vary=0, rough=0.55)


def own_light(name="own light"):
    """Each corner shines in its own colour (`tint`): what hangs in space has
    its day and its night painted on, for no lamp of the room reaches it."""
    if name not in kit.MATERIALS:
        m = kit.MATERIALS[name] = bpy.data.materials.new(name)
        n = kit.Nodes(m)
        n.set("Base Color", (0, 0, 0, 1))
        n.set("Specular IOR Level", 0.0)
        n.set("Emission Color", n.add("Attribute", attribute_name="tint").outputs[0])
        n.set("Emission Strength", 1.0)
    return kit.MATERIALS[name]
