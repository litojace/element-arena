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


def dial():
    """Paper that catches the light: it must read under its hood."""
    return hue("#fff3da", mottle=0.05, glow=0.30, worn=0, vary=0)


def ink():
    return hue("#5a3f4c", worn=0, vary=0, mottle=0.05)


def brass(dark=False):
    """Polished: no dents and no worn edges, unlike the ship's old gold."""
    return hue("#a8743a" if dark else "#f4c556", rough=0.28, metal=0.35, mottle=0.03, bump=0.0, worn=0, vary=0)


def glass():
    """A glint on it."""
    return hue("#ffffff", glow=0.9, worn=0, vary=0, mottle=0)


def coin():
    """Brighter than the ship's fittings: it lies in the shade of whoever
    guards it."""
    return hue("#ffd868", second="#f7bd4c", rough=0.4, metal=0.15, glow=0.10, worn=0.5, vary=0.06)


def jewel(col):
    return hue(col, rough=0.2, glow=0.22, mottle=0.14, worn=0.6, vary=0)


def copper():
    return hue("#c98a5a", second="#a8653f", rough=0.45, metal=0.4, worn=0.4, vary=0)


def flat(col):
    return hue(col, worn=0, vary=0, mottle=0.06)
