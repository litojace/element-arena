"""Crystal Hollow's colors: cool violet-gray cave rock, still teal water, and
crystals of violet, amber and teal."""
from dataclasses import dataclass

from rock import Stone

# The polished floor, ledge by ledge: near in lightness, apart in hue.
FLOOR = "#777b96", "#738198", "#7d7f96", "#6f7891"
FLOOR_WORN = "#9898b4"   # where feet have polished it
FLOOR_DEEP = "#5e5d78"   # toward the walls
LIP, FOOT = "#a2a3c0", "#403e58"      # a ledge's lit edge, and the shade at its foot
AGATE, AGATE_DARK = "#aaacc8", "#5c5b78"   # the fine lines that run along a ledge
STAIN = "#68868f"        # copper in the rock
VEIN = "#8ed3da"         # cracks that crystal has healed
RIM = "#8b9ab2"          # what still water left round its edge
BED = "#1f2b40"          # under the water

SLATE = Stone(tones=("#5a5376", "#67608a", "#4e4868", "#736b94", "#5f5880", "#857da6"), top="#8078a0", dust="#6f6890", crack="#1f1930", lit="#c9bfe8", bed=0.24, seed=6)
# Darker rock: the hall's far wall, and what stands in the lake.
DEEP = Stone(tones=("#454063", "#514b72", "#3c3757", "#5b547e", "#4a4569"), top="#645d87", dust="#544e74", crack="#17132a", lit="#9f96c6", bed=0.30, seed=9)

WATER_DEEP, WATER, WATER_EDGE = "#0a2c42", "#12495c", "#2b7d88"


@dataclass(frozen=True)
class Hue:
    """A crystal's colors, from its root to its point, and how it shines."""
    deep: str
    mid: str
    light: str
    core: str


VIOLET = Hue("#2c1a70", "#6a42d8", "#a27dff", "#e6dbff")
AMBER = Hue("#74300a", "#dc7d12", "#ffb435", "#ffe9ac")
TEAL = Hue("#07434f", "#0fa2ac", "#48ddd4", "#d6fff7")
PINK = Hue("#4d1a50", "#b0509f", "#f29ad0", "#ffe6f4")
BLUE = Hue("#1a2f74", "#3a69dc", "#82acff", "#e2ecff")

# The light crystals throw on the floor round them. Violet ones throw none: it
# could pass for a warning.
LIGHT_OF = {VIOLET: None, AMBER: "#c99a5c", TEAL: "#5fb7bd", BLUE: None}
# The hue of each piece of cover, by its place in the layout: two of each.
PAIRS = VIOLET, VIOLET, AMBER, AMBER, TEAL, TEAL

WOOD, WOOD_DARK, IRON = "#8a6248", "#4a3230", "#4b4860"
FLAME, LAMPLIGHT = "#ffd27a", "#ffa84e"
FOSSIL, FOSSIL_DARK = "#c9c0dc", "#7a7196"
CAP, CAP_LIT = "#4fb3b0", "#a6efe2"
