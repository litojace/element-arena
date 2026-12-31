"""The colors of Cragmuff's coliseum: honey limestone gone gray underfoot, the
older gray stone it all stands on, moss, amber, and the teal of its cloth."""
from rock import Stone

# The floor: slabs polished by hooves, and the sand the wind has laid on them.
SLABS = "#968860", "#9e8f66", "#8e815c", "#9a8960", "#968761", "#a1926a"
STONE = "#988c65"  # what they come to, all in all
SLAB_WORN, SLAB_EDGE, SLAB_LIT = "#b6a97d", "#74694b", "#cbbe91"
JOINT, CRACK = "#5d5238", "#524630"
SAND, SAND_LIT, SAND_SHADE = "#9c875b", "#af9a6b", "#82714c"
MOSS, MOSS_LIT = "#6c7b45", "#8b9a5a"
# The mosaic round the middle: its small stones, and what they were set in.
TESSERA, TESSERA_HORN, TESSERA_LINE, GROUT = "#a99b7d", "#5f7a72", "#92744f", "#84725b"
# Amber that welled up where the ram broke the floor.
VEIN, VEIN_LIT = "#b98534", "#d6a850"

# Dressed limestone: pale and warm where the sun has it, and the older gray
# stone of the steps, green with moss where the damp stays.
LIME = Stone(tones=("#c9b288", "#d3bd93", "#bfa77c", "#cdb58a"), top="#c4b087", dust="#a38d60", crack="#5a4636", lit="#fff0cc", bed=0.55, seed=21)
OLD = Stone(tones=("#8f8674", "#9a917e", "#857c6b"), top="#958c76", dust="#6f7d45", crack="#453b32", lit="#cfc6ae", bed=0.5, seed=22)
LIME_PLAIN, LIME_DARK, CARVED = "#d2bb90", "#a78f68", "#8a7150"
GOLD, GOLD_DARK = "#e0a236", "#8d5a18"
AMBER, AMBER_LIT, AMBER_DARK = "#e8962a", "#ffcf6b", "#a8560f"
LEAF = "#4c6b2e", "#6a8b3a", "#94b052"
