"""The first zone's colors: honey sandstone, pale trim, amber crystal. The floor is
as dark and as golden as it was before the remake, so every champion stands out
from it as well (look/contrast.py)."""
from spire.palette import Palette

P = Palette(
    slab="#957f5a", slab_lit="#b39b6d", slab_dark="#776347", slab_warm="#9b7b55",
    outer="#7f6948", outer_lit="#947c58",  # the bigger slabs outside the border
    trim="#b0986a", trim_lit="#c9b080",  # spokes, border and coping
    joint="#4a3423", lip="#d2b87e",
    seat="#543a29", seat_lit="#664833",  # the rune ring's dark stone
    rune="#ffc95a",
    disc="#c6a268", disc_lit="#e2c186",  # lit: the eye goes to the middle
    sand="#b89f68",
    vein="#eab64a",
    stud="#cf8f34",
    # What is built on it.
    wall="#b48a5c", wall_lit="#d2ab7a", wall_dark="#8a6442",
    cap="#dcc094",
    rock=("#9d7650", "#b58a5e", "#866143"), crack="#4d3527",
    crystal="#ffab1c", crystal_lit="#ffdc62", crystal_deep="#d87c0a",
    hollow="#3a2838",  # inside an arch
    door="#2f2c52", door_lit="#ffd98a",
)
