"""The Clubhouse's materials: cream paper, honey oak, white paint, brass."""
import comickit  # noqa: F401
from kit import hue, timber

OAK = ("#cd9a67", "#c4905d", "#d6a472")


def oak(i=0):
    return timber(OAK[i % 3], "#a87449", worn=0.25, vary=0.05, bump=0.3)


def oak_along(i=0):
    """Oak whose grain runs away from us."""
    return hue(OAK[i % 3], second="#a87449", wood="y", worn=0.25, vary=0.05, bump=0.3, mottle=0.12)


def walnut():
    return timber("#7c4d32", "#53301f", worn=0.3, vary=0.04)


def white():
    return hue("#f4ead6", second="#eadcc2", mottle=0.05, grain=6, bump=0.08, worn=0.1, vary=0.02, rough=0.6)


def brass():
    return hue("#e6b550", second="#c98f35", rough=0.32, metal=0.55, mottle=0.08, worn=0.4, vary=0.03)


def iron():
    return hue("#4a3b3c", second="#5d4b49", rough=0.5, metal=0.35, mottle=0.08, worn=0.2, vary=0)


def cloth(colour, deep=None, **how):
    return hue(colour, second=deep, **{"rough": 0.95, "mottle": 0.07, "grain": 60, "bump": 0.12, "worn": 0, "vary": 0, **how})


def plain(colour, **how):
    """Paint, card or plastic, all one colour."""
    return hue(colour, **{"mottle": 0.05, "bump": 0.05, "worn": 0.12, "vary": 0, "rough": 0.7, **how})
