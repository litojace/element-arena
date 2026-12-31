"""Sandstorm Canyon's colors: pale warm sand, banded red rock, dusty greens."""
from dataclasses import replace

from rock import Stone

SAND, SAND_LIT, SAND_DEEP = "#9e8874", "#aa937f", "#8f6f5d"
PEBBLE = "#9a6652", "#a87a62", "#8a5a4c"
# Clay that dried and cracked where water stood.
CLAY, CRACK = "#b09986", "#755444"
LOOSE, LOOSE_LIT, LOOSE_DEEP = "#b39d87", "#bfa994", "#a08972"
WASH, WASH_LIT, WASH_DEEP = "#b5845f", "#c39873", "#8f6048"

RED = Stone(tones=("#ac543c", "#ba6e4c", "#994836", "#c4865f", "#b26048", "#dcb896", "#a0503c"), top="#be9676", dust="#a78971", crack="#5e2a2e", bed=0.22, seed=4)
# The same beds as they show on something small.
SMALL = replace(RED, tones=("#b85c3e", "#cb7a50", "#a54c36", "#e6c39a", "#c06c4a"), top="#d39b74", bed=0.105, seed=12)
# Harder rock: what caps the pillars.
CAP = Stone(tones=("#b4694a", "#c47c56", "#a35c42"), top="#d8a880", dust="#c99a76", crack="#5a2628", bed=0.16, seed=7)

CACTUS, CACTUS_LIT, CACTUS_DARK = "#5f8a4c", "#8bb060", "#3f6640"
BLOOM = "#e8628a"
SAGE = ("#9c9c62", "#b4ac72", "#86894f")
ADOBE, ADOBE_LIT, ADOBE_DARK = "#d49a6a", "#ecbd8c", "#a86c48"
WOOD, WOOD_DARK = "#a5764c", "#5f3d28"
HOLLOW = "#4a2630"
CLOTH = ("#3f8f8a", "#e8b04a")
