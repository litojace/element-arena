"""The Locker Room's materials: glazed tile, painted steel, rubber, gold."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

GOLD, HOT, MINT, SKY, PAPER = "#f1b93f", "#d8404f", "#6fc3a5", "#7fc4e4", "#f4ead6"


def tile(i=0):
    """Glazed, a breath apart from one to the next."""
    return hue(("#c9d5d9", "#c1ced3", "#d0dadd")[i % 3], mottle=0.05, grain=5, bump=0.03, worn=0.05, vary=0, rough=0.32)


def dark_tile(i=0):
    return hue(("#6f95ab", "#688da3", "#779cb1")[i % 3], mottle=0.06, grain=5, bump=0.03, worn=0.05, vary=0, rough=0.32)


def grout():
    return hue("#a7adab", mottle=0.08, worn=0, vary=0, rough=0.95)


def floor_tile(i=0):
    return hue(("#bfc3bf", "#b3b9b7", "#c8cbc5")[i % 3], mottle=0.09, grain=9, bump=0.05, worn=0.10, vary=0, rough=0.45)


def panel():
    """The ceiling's own tiles."""
    return hue("#dedbd0", second="#d3cfc3", mottle=0.07, grain=34, bump=0.10, worn=0, vary=0.02, rough=0.95)


def steel():
    return hue("#a9b1ba", second="#97a1ab", rough=0.35, metal=0.55, mottle=0.06, worn=0.3, vary=0.02)


def door():
    """The lockers' own enamel."""
    return hue("#6f93a8", second="#658a9f", rough=0.42, mottle=0.06, grain=8, bump=0.05, worn=0.30, vary=0.05)


def frame():
    return hue("#48647a", second="#405a6f", rough=0.45, mottle=0.06, worn=0.30, vary=0)


def slot():
    return hue("#24303c", worn=0, vary=0, mottle=0.05, rough=0.8)


def gold():
    return plain(GOLD, second="#e2a534", rough=0.45, worn=0.25)


def bench():
    return timber("#b98556", "#8a5c3a", worn=0.25, vary=0.04, bump=0.3)
