"""The sixth zone's colors: dark basalt, old bronze, paper lanterns, fire opal. The
floor is a brown gray with nothing orange or red in it: a fire warning is
(look/contrast.py)."""
from spire.palette import Palette

P = Palette(
    slab="#534a42", slab_lit="#6e6257", slab_dark="#3a332e", slab_warm="#594f44",
    outer="#4e443b", outer_lit="#5d5449",
    trim="#807062", trim_lit="#a08f7b",
    joint="#140c0b", lip="#9d8775",
    seat="#2c1e1b", seat_lit="#382724",
    rune="#ffc766",
    disc="#857062", disc_lit="#9c8674",
    sand="#705e53",
    vein="#b08c50",  # ember gold, dull, in thin lines
    stud="#8f6b43",
    # What is built on it.
    wall="#857368", wall_lit="#a59284", wall_dark="#5a4c46",
    cap="#b09d8f",
    rock=("#5f5452", "#7a6c68", "#4a4140"), crack="#241a18",
    crystal="#ff9a42", crystal_lit="#ffe6ac", crystal_deep="#b9431f",
    hollow="#1d1012",
    door="#2a1a18", door_lit="#ffd08a",
)
BRONZE, BRONZE_LIT = "#a5743f", "#d6a765"
EMBER, EMBER_LIT, CINDER = "#a84420", "#e08a44", "#2b1f1d"     # coals, and those that went out
IRON, IRON_LIT = "#453a3c", "#655759"
PAPER, PAPER_LIT = "#f0843a", "#ffdc96"      # a lantern with its candle lit
