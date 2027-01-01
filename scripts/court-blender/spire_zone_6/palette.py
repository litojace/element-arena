"""The sixth zone's colors: dark basalt, old bronze, paper lanterns, fire opal. The
floor is a brown gray with nothing orange or red in it: a fire warning is
(look/contrast.py)."""
from spire.palette import Palette

P = Palette(
    slab="#564640", slab_lit="#67554d", slab_dark="#463934", slab_warm="#5c4b42",
    outer="#504139", outer_lit="#605047",
    trim="#7b675b", trim_lit="#94806f",
    joint="#211613", lip="#8a7565",
    seat="#2c1e1b", seat_lit="#382724",
    rune="#ffc766",
    disc="#857062", disc_lit="#9c8674",
    sand="#705e53",
    vein="#8a6c42",  # ember gold, dull, in thin lines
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
IRON, IRON_LIT = "#453a3c", "#655759"
PAPER, PAPER_LIT = "#f0843a", "#ffdc96"      # a lantern with its candle lit
