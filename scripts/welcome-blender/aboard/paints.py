"""The colors aboard: chapter 4's wood, gold, rope and cloths, and the few it
hasn't. Each is made when it is asked for: a material belongs to its scene."""
import comickit  # noqa: F401
from heights import palette as P
from heights.pillows import cloth
from heights.props import glow, marble, wood  # noqa: F401
from kit import hue
from things import gold, iron  # noqa: F401
from things import rope as _rope


def fabric(name):
    """ROSE, BUTTER, SKY, LILAC, MINT, CREAM or PLUM."""
    return cloth(getattr(P, name))


def rope():
    return _rope(P.BUTTER)


def paper():
    return hue("#f3e4c4", second="#e2cda6", mottle=0.10, grain=22, worn=0.15, vary=0)


def ink():
    return hue("#5a3f4c", worn=0, vary=0, mottle=0.05)


def copper():
    return hue("#c98a5a", second="#a8653f", rough=0.45, metal=0.4, worn=0.4, vary=0)


def flat(col):
    return hue(col, worn=0, vary=0, mottle=0.06)
