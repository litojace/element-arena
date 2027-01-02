"""The yard's colors: cool slate and plaster in the dusk, dark wood and tiles,
and one warm thing, the paper of the studio's screens. Inkpurr is the darkest
thing here, so the floor is a good deal paler than he is, and green-gray: a
blue slate would hide Tidefin."""
import courtkit  # noqa: F401
import kit

SLATE = "#407f72", "#3d7c70", "#448374", "#3d7f70"  # hardly apart: no stone may look lit
SLATE_LIT, JOINT = "#699a8e", "#1e4c47"
WASH = "#3f4058"  # dried ink
LAMPLIGHT = "#dcb070"  # the paper's light on stone
GRAVEL, GRAVEL_LIT, GRAVEL_LOW = "#94938f", "#aaa8a0", "#757478"
PETALS = "#c79aa6", "#b98a9c", "#8f9a62"  # fallen: two of plum, a leaf
JOINT_MOSS = "#466b46"  # greener than the garden's: the dusk reddens it
MOSS, MOSS_LIT, EARTH = "#4d6a62", "#6c8b75", "#54506a"
POND, POND_DEEP, POND_SKY = "#3f4f80", "#2b335e", "#a897c8"
SKY_LOW, SKY_HIGH = "#d9a3b4", "#575a9c"
PAPER, INK = "#ffd596", "#2c2444"
PINE = "#2f4f52", "#44706a", "#6c9a86"  # a leaf's shade, body and light


def plaster(shaded=False):
    return kit.hue("#6f6b88" if shaded else "#b0aabd", second="#605c7a" if shaded else "#9a94ae", mottle=0.08, worn=0.25, vary=0.02)


def stone(dark=False):
    return kit.hue("#62627f" if dark else "#7b7b97", second="#55556f" if dark else "#6c6c89", mottle=0.12, worn=0.35, vary=0.05)


def tile(n=0):
    return kit.hue(("#454a70", "#4d5279", "#3f4467")[n % 3], mottle=0.10, worn=0.40, rough=0.6, vary=0.03)


def ridge():
    return kit.hue("#6a7097", mottle=0.08, worn=0.5, rough=0.6, vary=0)


def wood(pale=False):
    return kit.timber("#8a6257" if pale else "#604553", dark="#3c2b3c")


def paper():
    """Oiled paper with the lamp behind it."""
    return kit.hue(PAPER, second="#ffc27c", mottle=0.06, glow=0.62, worn=0, vary=0.02)


def lamp():
    """A small lamp's paper, warmer than the studio's screens."""
    return kit.hue("#ffbf6e", mottle=0.04, glow=0.9, worn=0, vary=0)


def shadow_on_paper():
    return kit.hue("#c17f58", mottle=0.04, glow=0.16, worn=0, vary=0)


def ink():
    return kit.hue(INK, rough=0.15, mottle=0.03, worn=0, vary=0)


def china():
    return kit.hue("#d5cfe2", rough=0.3, mottle=0.04, worn=0.1, vary=0)


def gilt():
    return kit.hue("#c79a4e", second="#e8c06c", rough=0.4, mottle=0.08, worn=0.4, vary=0)


def bamboo(n=0):
    return kit.hue(("#7f9a70", "#90a877", "#6d8a68")[n % 3], mottle=0.08, worn=0.2, vary=0.05)


def hair(inked=False):
    return kit.hue("#3a3054" if inked else "#e8dfd6", mottle=0.08, worn=0, vary=0)
