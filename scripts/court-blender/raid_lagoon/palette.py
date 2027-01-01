"""Crabalot's colors. Honey sand is his alone: what is built here is damper and
a little cooler, and the floor is clean damp sand, darker than all that stands."""
import courtkit  # noqa: F401
import kit

FLOOR, FLOOR_DAMP, SHEEN = "#ae9a79", "#a28f72", "#c3c1b4"
BEACH, BEACH_DAMP = "#dcc59a", "#b79c74"
# Molded sand: its damp foot, its body, and what the sun has dried on top.
DAMP, MOLDED, DRIED, SCRATCH = "#9f8d6f", "#bdab8b", "#d8cbae", "#8a7659"
POOL_RIM, POOL_SHALLOW, POOL, POOL_DEEP, POOL_SKY = "#8f7a5a", "#a9bb9c", "#63aaa6", "#35838c", "#cfe9ee"
SEA, SEA_FAR = "#56bdb6", "#7ccbd0"
WAVE_FOOT, WAVE_FACE, WAVE_LIT, FOAM = "#2c97a0", "#4cc0b6", "#c2f7dc", "#fbfff9"
SKY_LOW, SKY_HIGH = "#dcf0ee", "#7cc4e4"


def shell(tone="#f5e6dc"):
    return kit.hue(tone, vary=0, mottle=0.04)


def wood(tone="#a9784f"):
    return kit.timber(tone)


def toy(tone="#4f93d6"):
    return kit.hue(tone, vary=0, mottle=0.03)


def flag():
    return kit.hue("#55b87a", vary=0, mottle=0)


def cloth():
    return kit.hue("#f2ead6", vary=0, mottle=0.05)


def weed():
    return kit.hue("#6f8a4c", vary=0, mottle=0.12)
