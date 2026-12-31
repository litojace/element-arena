"""Neon Rooftop's colors: cool wet concrete kept to a calm middle tone, dark
brick, painted steel, and the two lights of its signs, cyan and rose, with a
little amber from the windows."""
from kit import hue

from coilworks.palette import copper, hazard, iron, lit, plain, steel  # noqa: F401

SLAB, SLAB_LIT, SLAB_DARK, SLAB_WARM = "#7a7e88", "#9093a0", "#676b79", "#8a8382"
JOINT, LIP, DAMP = "#454757", "#b2b5c0", "#5a5e72"
PATCH, PATCH_LIT = "#646778", "#777a89"
PAINT = "#d9b765"
PUDDLE, PUDDLE_SKY = "#4a5472", "#7888a8"
CYAN, ROSE, AMBER = "#5fe0f0", "#ff7cb8", "#ffc873"
CHANNEL, CHANNEL_LIT, RUBBER = "#3d425c", "#767e9a", "#33364d"
COPPER, COPPER_LIT, YELLOW, BLACK = "#c98754", "#f2b988", "#dcb04c", "#3a3a52"


def tube(tone):
    """Neon: its own color to the eye, never burnt out to white."""
    return hue(tone, glow=1.15, mottle=0, worn=0, vary=0)
