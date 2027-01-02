"""The third zone's colors: dark slate, quiet plaster, blue glazed tile, crystals
pale as candles. The slate is as dark as the floor was before the remake, but
neutral: the Echoes' rings and the Shadow warnings are violet, and stand out more
from a stone that has none (look/contrast.py)."""
from spire.palette import Palette

P = Palette(
    slab="#3d434b", slab_lit="#646e7a", slab_dark="#1f232a", slab_warm="#46484a",
    outer="#3d434c", outer_lit="#4b525c",
    trim="#52565e", trim_lit="#696d77",
    joint="#0e0b18", lip="#6c727d",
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
TILE, TILE_LIT, TILE_EDGE = "#4c5b72", "#70819a", "#a9b6c8"   # blue glaze, its light
PLASTER, PLASTER_LOW = "#d2cdc8", "#a29da2"                  # an old white wall, where rain runs down it
LIMESTONE, LIMESTONE_LOW = "#b3b4b2", "#868a8c"              # the scholars' rocks
WOOD, WOOD_DARK = "#5b4038", "#3b2a2b"
BRASS = "#b08d55"
PAPER, PAPER_LIT = "#f09a4a", "#ffd58c"      # a lantern with its candle lit
