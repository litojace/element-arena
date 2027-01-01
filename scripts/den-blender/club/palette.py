"""The Clubhouse's materials: cream paper, honey oak, white paint, brass."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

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
