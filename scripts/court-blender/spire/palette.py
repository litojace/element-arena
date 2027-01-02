"""The colors a Spire zone's platform and all that is built on it are made of."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Palette:
    # The paving round the seal; the bigger slabs outside its border.
    slab: str
    slab_lit: str
    slab_dark: str
    slab_warm: str
    outer: str
    outer_lit: str
    # Border and coping.
    trim: str
    trim_lit: str
    joint: str
    lip: str
    # The rune ring, and the disc the floor's number stands on.
    seat: str
    seat_lit: str
    rune: str
    disc: str
    disc_lit: str
    sand: str      # dust where people walk
    vein: str      # what runs through the stone
    stud: str
    # What is built on it.
    wall: str
    wall_lit: str
    wall_dark: str
    cap: str
    rock: tuple[str, ...]
    crack: str
    crystal: str
    crystal_lit: str
    crystal_deep: str
    hollow: str    # inside an arch
    door: str
    door_lit: str
