"""The Treehouse's materials: warm planks, darker beams, bark, rope, leaves."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, clear_glass, cloth, iron, plain  # noqa: F401

GOLD, HOT, PAPER = "#e6ab3f", "#d8404f", "#f4ead6"
WALL = (("#d0aa7c", "#ab865b"), ("#c8a172", "#a27d54"), ("#d8b386", "#b28e62"), ("#c19a6a", "#9a764e"))
FLOOR = (("#9d7755", "#805c3e"), ("#946f4e", "#785639"), ("#a57f5c", "#876446"), ("#8d6848", "#714f34"))


def upright(i=0):
    """Planks that stand: grain and knots run up them."""
    colour, deep = WALL[i % 4]
    return timber(colour, deep, worn=0.16, vary=0, bump=0.3)


def boards():
    """What the floor is laid with."""
    return [hue(c, second=d, wood="y", worn=0.14, vary=0, mottle=0.12, bump=0.25, rough=0.70) for c, d in FLOOR]


def roof(i=0):
    """The roof's boards, no two beside each other alike."""
    colour, deep = (("#8d6340", "#6b472b"), ("#805836", "#603e25"), ("#976c47", "#744e30"))[i % 3]
    return timber(colour, deep, worn=0.15, vary=0, bump=0.3)


def beam():
    return timber("#7d5232", "#593821", worn=0.3, vary=0.03, bump=0.35)


def rafter(i=0):
    """A beam that runs toward us."""
    return hue(("#774d2f", "#70482b")[i % 2], second="#53331e", wood="y", worn=0.3, vary=0.03, bump=0.35, mottle=0.12)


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
