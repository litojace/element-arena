"""Neon Rooftop's colors: cool wet concrete kept to a calm middle tone, dark
brick, painted steel, and the two lights of its signs, cyan and rose, with a
little amber from the windows."""
from kit import hue

from coilworks.palette import copper, hazard, iron, lit, plain, steel  # noqa: F401

SLAB, SLAB_LIT, SLAB_DARK, SLAB_WARM = "#818780", "#99a098", "#696f67", "#918b7c"
JOINT, LIP, DAMP = "#43454a", "#b8b9b2", "#5a5d62"
PATCH, PATCH_LIT = "#595f5d", "#6a716c"
PAINT = "#d9b765"
PUDDLE, PUDDLE_SKY, WET = "#1f2330", "#54566c", "#3f424a"
LAMP, LAMP_LIT = "#e8544a", "#ffc4b4"
CYAN, ROSE, AMBER = "#5fe0f0", "#ff7cb8", "#ffc873"
PLATE, PLATE_LIT = "#7c838c", "#b4bac0"
CHANNEL, CHANNEL_LIT, RUBBER = "#3d425c", "#767e9a", "#33364d"
COPPER, COPPER_LIT, YELLOW, BLACK = "#c98754", "#f2b988", "#dcb04c", "#3a3a52"


def tube(tone):
    """Neon: its own color to the eye, never burnt out to white."""
    return hue(tone, glow=1.15, mottle=0, worn=0, vary=0)


def enamel(n=0):
    """A machine's painted shell: pale and a little warm, so that it stands
    clear of the floor."""
    return hue(("#c3c6c4", "#d6d6cf", "#8d939c")[n], second=("#a9b0b4", "#c2c6c4", "#767d8a")[n], rough=0.4, metal=0.1, mottle=0.08, grain=24, bump=0.12, worn=0.3, vary=0)


def tin(dark=False):
    """The tank's roof: red paint gone to rust."""
    return hue("#8a3f4b" if dark else "#a04c52", second="#7c3a4c" if dark else "#b8604f", rough=0.5, metal=0.2, mottle=0.18, grain=20, bump=0.25, worn=0.4, vary=0)
