"""The yard's colors: cool slate and plaster in the dusk, dark wood and tiles,
and one warm thing, the paper of the studio's screens. Inkpurr is the darkest
thing here, so the floor is a good deal paler than he is."""
import courtkit  # noqa: F401
import kit

SLATE = "#8789a1", "#83869e", "#8a8ba3", "#82869d"  # hardly apart: no stone may look lit
SLATE_MEAN, SLATE_LIT, JOINT = "#8285a0", "#a3a4bd", "#4c4c69"
WASH = "#5d5d80"  # old ink, washed into the stones
GRAVEL, GRAVEL_LIT, GRAVEL_LOW = "#8b8ba6", "#a2a1b8", "#6a6a89"
MOSS, MOSS_LIT, EARTH = "#4d6a62", "#6c8b75", "#54506a"
POND, POND_DEEP, POND_SKY = "#3f4f80", "#2b335e", "#a897c8"
SKY_LOW, SKY_HIGH = "#d9a3b4", "#575a9c"
PAPER, INK = "#ffd596", "#2c2444"
PINE = "#2f4f52", "#44706a", "#6c9a86"  # a leaf's shade, body and light


def plaster():
    return kit.hue("#a8a2bb", second="#928cab", mottle=0.08, worn=0.25, vary=0.02)


def stone(dark=False):
    return kit.hue("#62627f" if dark else "#7b7b97", second="#55556f" if dark else "#6c6c89", mottle=0.12, worn=0.35, vary=0.05)


def tile(n=0):
    return kit.hue(("#454a70", "#4d5279", "#3f4467")[n % 3], mottle=0.10, worn=0.40, rough=0.6, vary=0.03)


def wood(pale=False):
    return kit.timber("#8a6257" if pale else "#604553", dark="#3c2b3c")


def paper():
    """Oiled paper with the lamp behind it."""
    return kit.hue(PAPER, second="#ffc27c", mottle=0.06, glow=0.62, worn=0, vary=0.02)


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
