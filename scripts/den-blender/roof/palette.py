"""The Rooftop's materials: brick and painted steel, a weathered deck, a city
of violet walls and warm windows."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401
from room import UNIT

GOLD, HOT, CREAM, MINT = "#eab648", "#d8394b", "#f4e9d2", "#6fd6b4"
WALLS = (("#443e85", "#383374"), ("#4d4490", "#3f387c"), ("#3b3a7c", "#31306c"), ("#564a92", "#473d80"))
LIT = ("#ffc14e", "#ffd88c", "#ff9a5c", "#ffc14e", "#ffcc66", "#8fd8ee")
BRICK = (44 * UNIT, 15 * UNIT)


def tower(i=0):
    colour, deep = WALLS[i % 4]
    return hue(colour, second=deep, mottle=0.08, grain=3, bump=0.1, worn=0, vary=0, rough=0.9)


def far(i=0):
    return hue(("#5a4a94", "#64509a")[i % 2], worn=0, vary=0, mottle=0.04, bump=0, rough=1.0)


def ledge():
    return hue("#6a61ad", second="#584f99", mottle=0.08, bump=0.1, worn=0, vary=0)


def pane():
    return hue("#1d1b45", rough=0.35, mottle=0.04, bump=0, worn=0, vary=0)


def lit(i=0):
    return hue(LIT[i % len(LIT)], glow=0.95, worn=0, vary=0, mottle=0.05, bump=0)


def stone_light():
    """The tall tower's own floodlit stone."""
    return hue("#f0d3a0", second="#d9b380", glow=0.42, mottle=0.08, grain=4, bump=0.1, worn=0, vary=0)


def neon(colour):
    return hue(colour, glow=3.2, worn=0, vary=0, mottle=0, bump=0)


def tube_off(colour):
    """The same tube with its current gone."""
    return hue(colour, worn=0, vary=0, mottle=0, bump=0, rough=0.3)


def brick():
    return hue("#a3606a", second="#8c4f60", blocks=(*BRICK, "#5d3f5c", 0), mottle=0.14, grain=24, bump=0.3, worn=0.1, vary=0, rough=0.95)


def coping():
    return hue("#b3adcb", second="#9a94b8", mottle=0.12, grain=20, bump=0.3, worn=0.3, vary=0, rough=0.9)


def rail():
    return hue("#4b4a78", second="#3d3c66", rough=0.45, metal=0.3, mottle=0.06, bump=0.05, worn=0.25, vary=0)


def steel():
    return hue("#a3a0c2", second="#8a87ac", rough=0.45, metal=0.25, mottle=0.08, bump=0.1, worn=0.25, vary=0)


def dark_steel():
    return hue("#454162", second="#363250", rough=0.5, metal=0.25, mottle=0.08, bump=0.1, worn=0.25, vary=0)


def plaster():
    return hue("#7d6ca6", second="#6c5b95", mottle=0.12, grain=12, bump=0.25, worn=0.15, vary=0, rough=0.95)


def deck():
    return [hue(c, second=d, wood="y", worn=0.18, vary=0, mottle=0.14, bump=0.3, rough=0.75) for c, d in
            (("#a37a5c", "#835d46"), ("#98704f", "#78533c"), ("#ac8467", "#8b6650"), ("#8f6a50", "#6f4e3b"))]


def oak():
    return timber("#b07a4c", "#865433", worn=0.3, vary=0, bump=0.3)


def dark_oak():
    return timber("#7c5238", "#5b3826", worn=0.3, vary=0, bump=0.3)


def terracotta():
    return hue("#cf7650", second="#b7623f", mottle=0.12, grain=20, bump=0.15, worn=0.2, vary=0, rough=0.9)


def soil():
    return hue("#4c3529", second="#3c291f", mottle=0.2, grain=40, bump=0.8, worn=0, vary=0, rough=1.0)


def leaf(i=0):
    colour, deep = (("#4b9457", "#3a7c4b"), ("#63a960", "#4f9353"), ("#82c070", "#69ab60"))[i % 3]
    return hue(colour, second=deep, mottle=0.14, grain=12, bump=0.15, worn=0.05, vary=0, rough=0.55)


def fur(colour, deep=None):
    return hue(colour, second=deep, mottle=0.08, grain=50, bump=0.25, worn=0, vary=0, rough=1.0)
