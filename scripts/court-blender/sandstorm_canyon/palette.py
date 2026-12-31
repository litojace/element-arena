"""Sandstorm Canyon's colors: pale warm sand, banded red rock, dusty greens."""
from dataclasses import replace

from rock import Stone

SAND, SAND_LIT, SAND_DEEP = "#ab8a6f", "#be9b79", "#916a54"
SAND_SHADE = "#97765f"   # the lee of a dune: cooler, not only darker
PEBBLE = "#9a6652", "#a87a62", "#8a5a4c"
# Clay that dried and cracked where water stood.
CLAY, CLAY_LIT, CRACK = "#b59a7c", "#c9ae8c", "#6d4c3e"
TAIL = "#d8bf9d"     # the finest, palest sand: tails, rims, heaps
LOOSE, LOOSE_LIT, LOOSE_DEEP = "#b89d80", "#cdb393", "#937659"
WASH, WASH_LIT, WASH_DEEP = "#b5845f", "#c39873", "#8f6048"

# The hard pale beds that run level through every cliff.
PALE = "#dcae84"
RED = Stone(tones=("#ac543c", "#ba6e4c", "#994836", "#c4865f", "#b26048", "#dcb896", "#a0503c"), top="#c49a74", dust="#b3936f", crack="#54252a", bed=0.22, seed=4,
            bands=((26, 30, PALE), (50, 53, PALE), (71, 74, PALE), (88, 94, PALE), (119, 123, PALE), (150, 156, PALE), (-22, -19, PALE), (-50, -45, PALE), (-80, -77, PALE)))
# The same beds as they show on something small.
SMALL = replace(RED, bands=(), tones=("#b85c3e", "#cb7a50", "#a54c36", "#e6c39a", "#c06c4a"), top="#d39b74", bed=0.105, seed=12)
# Harder rock: what caps the pillars.
CAP = Stone(tones=("#b4694a", "#c47c56", "#a35c42"), top="#d8a880", dust="#c99a76", crack="#5a2628", bed=0.16, seed=7)

CACTUS, CACTUS_LIT, CACTUS_DARK = "#5f8a4c", "#8bb060", "#3f6640"
BLOOM = "#e8628a"
SAGE = ("#9c9c62", "#b4ac72", "#86894f")
ADOBE, ADOBE_LIT, ADOBE_DARK = "#d49a6a", "#ecbd8c", "#a86c48"
WOOD, WOOD_DARK = "#a5764c", "#5f3d28"
HOLLOW = "#4a2630"
CLOTH = ("#3f8f8a", "#e8b04a")
BONE, BONE_OLD = "#e6d8bc", "#b89c7c"
CLAY_POT, CLAY_POT_DARK = "#b4643e", "#7c3f2c"
