"""The third zone's colors: dark slate, quiet plaster, blue glazed tile, crystals
pale as candles. The slate is as dark as the floor was before the remake, but
neutral: the Echoes' rings and the Shadow warnings are violet, and stand out more
from a stone that has none (look/contrast.py)."""
from spire.palette import Palette

P = Palette(
    slab="#3f454d", slab_lit="#4e555e", slab_dark="#31363e", slab_warm="#46484a",
    outer="#3d434c", outer_lit="#4b525c",
    trim="#54585f", trim_lit="#6b6f78",
    joint="#221839", lip="#6c727d",
    seat="#1f1c2d", seat_lit="#29263a",
    rune="#ffd98a",
    disc="#6a7080", disc_lit="#808797",  # lit: the eye goes to the middle
    sand="#595c62",
    vein="#3a2a5c",  # ink
    stud="#a8834a",
    # What is built on it.
    wall="#8f8d95", wall_lit="#aaa8ae", wall_dark="#5f5d69",
    cap="#a3a2ab",
    rock=("#59606d", "#717886", "#474d5a"), crack="#1e1b2c",
    crystal="#ffcf7a", crystal_lit="#fff3cf", crystal_deep="#b9743a",
    hollow="#1b1730",
    door="#1c1734", door_lit="#ffe6a8",
)
TILE, TILE_LIT, TILE_EDGE = "#3c4657", "#586577", "#8f9aaa"   # blue glaze, its light
PLASTER, PLASTER_LOW = "#a5a2a4", "#7d7a82"                  # an old white wall, where rain runs down it
LIMESTONE, LIMESTONE_LOW = "#b3b4b2", "#868a8c"              # the scholars' rocks
WOOD, WOOD_DARK = "#5b4038", "#3b2a2b"
BRASS = "#b08d55"
