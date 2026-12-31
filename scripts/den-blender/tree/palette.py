"""The Treehouse's materials: warm planks, darker beams, bark, rope, leaves."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

GOLD, HOT, PAPER = "#e6ab3f", "#d8404f", "#f4ead6"
WALL = (("#c29c74", "#9c7853"), ("#ba936a", "#94704c"), ("#caa57d", "#a3805a"), ("#b38b62", "#8c6946"))
FLOOR = (("#8f6a4c", "#725036"), ("#876346", "#6b4a32"), ("#977253", "#785740"), ("#815d41", "#664630"))


def upright(i=0):
    """Planks that stand: grain and knots run up them."""
    colour, deep = WALL[i % 4]
    return timber(colour, deep, worn=0.16, vary=0, bump=0.3)


def boards():
    """What the floor is laid with."""
    return [hue(c, second=d, wood="y", worn=0.14, vary=0, mottle=0.12, bump=0.25, rough=0.70) for c, d in FLOOR]


def roof():
    return timber("#76502f", "#553620", worn=0.15, vary=0.05, bump=0.3)


def beam():
    return timber("#734a2d", "#50311c", worn=0.3, vary=0.03, bump=0.35)


def rafter(i=0):
    """A beam that runs toward us."""
    return hue(("#6d452a", "#674127")[i % 2], second="#4b2d1a", wood="y", worn=0.3, vary=0.03, bump=0.35, mottle=0.12)


def dark():
    return timber("#6d4429", "#4d2e1b", worn=0.3, vary=0.03)


def bark():
    return hue("#7d6252", second="#5f493c", mottle=0.22, grain=9, bump=0.7, worn=0.35, vary=0, rough=0.95)


def rope():
    return cloth("#d3b076", "#b98f55")


def leaf(i=0):
    colour, deep = (("#4f9458", "#3f7f4b"), ("#68aa62", "#559654"), ("#86c274", "#6fb064"))[i % 3]
    return hue(colour, second=deep, mottle=0.14, grain=12, bump=0.15, worn=0.05, vary=0, rough=0.55)


def moss():
    return hue("#79a851", second="#5f8f42", mottle=0.2, grain=40, bump=0.6, worn=0, vary=0, rough=1.0)
