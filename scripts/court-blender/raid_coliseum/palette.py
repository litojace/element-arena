"""The colors of Cragmuff's coliseum: honey limestone gone gray underfoot, the
older gray stone it all stands on, moss, amber, and the teal of its cloth."""
from dataclasses import replace

from rock import Stone

# The floor: slabs polished by hooves, and the sand the wind has laid on them.
SLABS = "#9c865c", "#a48d62", "#947f58", "#a0875c", "#9c855d", "#a79066"
STONE = "#9e8a61"  # what they come to, all in all
SLAB_WORN, SLAB_EDGE, SLAB_LIT = "#bca779", "#796747", "#d1bc8d"
JOINT, CRACK = "#625035", "#57442d"
SAND, SAND_LIT, SAND_SHADE = "#9e865b", "#b39969", "#84704b"
MOSS, MOSS_LIT = "#6c7b45", "#8b9a5a"
# The mosaic round the middle: its small stones, and what they were set in.
TESSERA, TESSERA_HORN, TESSERA_LINE, GROUT = "#af9979", "#67786e", "#97724b", "#8a7057"
# Amber that welled up where the ram broke the floor.
VEIN, VEIN_LIT = "#a87c3c", "#c49a52"

# Dressed limestone: pale and warm where the sun has it, and the older gray
# stone of the steps, green with moss where the damp stays.
LIME = Stone(tones=("#c9b288", "#d3bd93", "#bfa77c", "#cdb58a"), top="#c4b087", dust="#a38d60", crack="#5a4636", lit="#fff0cc", bed=0.55, seed=21)
OLD = Stone(tones=("#8f8674", "#9a917e", "#857c6b"), top="#958c76", dust="#6f7d45", crack="#453b32", lit="#cfc6ae", bed=0.5, seed=22)
# The pillars' own: bleached by the sun, paler than any ground, so that what
# stops a fighter is told from the floor at a glance.
PALE = replace(LIME, tones=("#ded2b8", "#e6dcc5", "#d5c8ab", "#e1d6bd"), top="#e4d9c0", dust="#bfae88", lit="#fffaf0", seed=24)
LIME_SHADE = replace(LIME, tones=("#b9a27a", "#c2ab82", "#ae9770"), top="#b5a17a", seed=23)
# The seats: treads worn pale by all who sat there, and the risers under them.
TREAD = replace(LIME, tones=("#d8c6a0", "#e0cfab", "#cebb94"), top="#d9c8a3", seed=25)
RISER = replace(LIME, tones=("#796445", "#826c4b", "#705c3f"), top="#796445", lit="#94805b", seed=26)
# The floor's own edge toward us.
RIM = replace(LIME, tones=("#8f7d5a", "#978560", "#877553"), top="#a08b62", lit="#a08b62", seed=27)
# The side walls: no brighter than the slabs in the light, so that they frame
# the floor and the eye stays on the fight.
FLANK = replace(LIME, tones=("#bba67b", "#c3ae84", "#b19c71"), top="#baa67b", lit="#dccb9e", seed=28)
FLANK_OLD = replace(LIME, tones=("#aa966d", "#b29e75", "#a08c65"), top="#ac9870", lit="#c6b288", seed=29)
LIME_PLAIN, LIME_DARK, CARVED = "#d2bb90", "#a78f68", "#8a7150"
GOLD, GOLD_DARK = "#e0a236", "#8d5a18"
AMBER, AMBER_LIT, AMBER_DARK = "#e8962a", "#ffcf6b", "#a8560f"
LEAF = "#4c6b2e", "#6a8b3a", "#94b052"

# The land round it: dry grass on pale earth, and what stands far off.
EARTH, EARTH_LIT = "#a58c60", "#b89f72"
GRASS, GRASS_LIT, GRASS_DRY = "#7d8450", "#97995e", "#a89d63"
CLOTH, CLOTH_LINE, CLOTH_DARK = "#3f8a80", "#e2bd6a", "#2c645f"
HOLLOW, WOOD, WOOD_DARK = "#4a3a33", "#8a6340", "#54392a"
WOOL, WOOL_SHADE, FACE = "#ece0c6", "#cdbd9f", "#6b4f48"
RANGE, RANGE_LIT, RANGE_DARK, RANGE_FOOT = "#a88e98", "#d3b6a6", "#836f86", "#97965f"
CYPRESS = "#4d6040", "#66794a", "#84934f"
