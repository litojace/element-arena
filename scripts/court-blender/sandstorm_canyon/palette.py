"""Sandstorm Canyon's colors: pale warm sand, banded red rock, dusty greens."""
from dataclasses import replace

from rock import Stone

SAND, SAND_LIT, SAND_DEEP = "#ab9a85", "#b8a792", "#9c7f6b"
PEBBLE = "#9a6652", "#a87a62", "#8a5a4c"
# Clay that dried and cracked where water stood.
CLAY, CRACK = "#bfae9a", "#80604f"
LOOSE, LOOSE_LIT, LOOSE_DEEP = "#c2b29b", "#cfc0aa", "#ad9b83"
WASH, WASH_LIT, WASH_DEEP = "#b5845f", "#c39873", "#8f6048"

RED = Stone(tones=("#a2523e", "#ae6a4c", "#914638", "#b9805f", "#a85c48", "#cfae90", "#974e3e"), top="#b79074", dust="#b59b82", crack="#5e2a2e", bed=0.22, seed=4)
# The same beds as they show on something small.
SMALL = replace(RED, bed=0.105, seed=12)
# Harder, darker rock: what caps the pillars.
CAP = Stone(tones=("#935644", "#a2654c", "#824b3f"), top="#b08a70", dust="#b59b82", crack="#5a2628", bed=0.16, seed=7)

CACTUS, CACTUS_LIT, CACTUS_DARK = "#5f8a4c", "#8bb060", "#3f6640"
BLOOM = "#e8628a"
SAGE = ("#9c9c62", "#b4ac72", "#86894f")
ADOBE, ADOBE_LIT, ADOBE_DARK = "#d49a6a", "#ecbd8c", "#a86c48"
WOOD, WOOD_DARK = "#a5764c", "#5f3d28"
HOLLOW = "#4a2630"
CLOTH = ("#3f8f8a", "#e8b04a")
