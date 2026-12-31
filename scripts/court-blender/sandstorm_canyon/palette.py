"""Sandstorm Canyon's colors: pale warm sand, banded red rock, dusty greens."""
from dataclasses import replace

from rock import Stone

SAND, SAND_LIT, SAND_DEEP = "#c8a582", "#d3b391", "#b38665"
LOOSE, LOOSE_LIT, LOOSE_DEEP = "#e3c69d", "#f1dbb6", "#c39a70"
WASH, WASH_LIT, WASH_DEEP = "#b5845f", "#c39873", "#8f6048"

RED = Stone(tones=("#b2593f", "#c4724c", "#a04d39", "#d08a60", "#b9634a", "#e4bd97", "#a7543f"), top="#d3a078", dust="#cfa883", crack="#642c30", bed=0.22, seed=4)
# The same beds as they show on something small.
SMALL = replace(RED, bed=0.105, seed=12)
# Harder, darker rock: what caps the pillars.
CAP = Stone(tones=("#a55a40", "#b86a48", "#94503c"), top="#c98c64", dust="#cfa883", crack="#5a2628", bed=0.16, seed=7)

CACTUS, CACTUS_LIT, CACTUS_DARK = "#5f8a4c", "#8bb060", "#3f6640"
BLOOM = "#e8628a"
SAGE = ("#8f9a62", "#a8ab6e", "#76854f")
ADOBE, ADOBE_LIT, ADOBE_DARK = "#d49a6a", "#ecbd8c", "#a86c48"
WOOD, WOOD_DARK = "#a5764c", "#5f3d28"
HOLLOW = "#4a2630"
CLOTH = ("#3f8f8a", "#e8b04a")
