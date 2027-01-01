"""The Beach Hut's materials: bamboo, straw, driftwood, sand, sea-worn paint."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

GOLD, HOT, PINK, PAPER, SKY, MINT = "#eab43f", "#d63a47", "#f08fae", "#f8efdc", "#8fd0ec", "#66c79a"
BLUE = "#2f8fb0"


def bamboo(i=0):
    """A culm: waxy, one a little greener or browner than the next."""
    colour, deep = (("#d6be8f", "#c9ae7a"), ("#cfb584", "#c0a36e"), ("#dcc79b", "#cfb685"), ("#cbb07d", "#bb9d69"))[i % 4]
    return hue(colour, second=deep, rough=0.45, mottle=0.08, grain=9, bump=0.06, worn=0, vary=0)


def joint():
    return hue("#9c7c50", second="#896a42", rough=0.6, mottle=0.08, worn=0.2, vary=0)


def old_bamboo(i=0):
    """The roof's poles, smoked darker."""
    colour, deep = (("#a4773f", "#8c6231"), ("#99703c", "#83592c"), ("#ad8048", "#956a37"))[i % 3]
    return hue(colour, second=deep, rough=0.5, mottle=0.1, grain=9, bump=0.08, worn=0, vary=0)


def straw(i=0):
    return hue(("#d5ab62", "#c89b52", "#dfb970", "#bb8d47", "#cfa45b", "#e6c47f")[i % 6], rough=0.95, mottle=0.06, bump=0, worn=0, vary=0)


def rope():
    return hue("#e3cb98", second="#cfb27a", rough=0.95, mottle=0.1, grain=60, bump=0.3, worn=0, vary=0)


def driftwood():
    return timber("#b99a74", "#927451", worn=0.3, vary=0.02, bump=0.3)


def frame_wood():
    return timber("#9a6a40", "#75492a", worn=0.3, vary=0.02, bump=0.3)


def dark():
    return hue("#5d4025", worn=0, vary=0)


def cane(i=0):
    """The woven skirting."""
    return hue(("#cdaa6c", "#bd985a")[i % 2], second=("#bf9b5f", "#ae894e")[i % 2], rough=0.7, mottle=0.08, worn=0.1, vary=0)


def sand():
    return hue("#f1e6c9", second="#e8d9b5", rough=1.0, mottle=0.10, grain=110, bump=0.35, worn=0, vary=0)


def packed_sand():
    """A sandcastle's: damp, a little deeper."""
    return hue("#e9d3a2", second="#dbc18c", rough=1.0, mottle=0.12, grain=90, bump=0.45, worn=0.15, vary=0)


def rush(i=0):
    colour, deep = (("#dcb873", "#cda65f"), ("#d4ad66", "#c49a53"), ("#e2c282", "#d4b06c"))[i % 3]
    return hue(colour, second=deep, wood=True, rough=0.9, mottle=0.05, bump=0.25, worn=0, vary=0)


def leaf(i=0):
    return hue(("#4f9d4c", "#6db355", "#3d8745")[i % 3], second=("#6db355", "#8ac764", "#4f9d4c")[i % 3], rough=0.7, mottle=0.1, worn=0, vary=0)


def glass(colour):
    """A glass float or sea glass: smooth, lit a little from inside."""
    return hue(colour, rough=0.12, glow=0.10, mottle=0.04, worn=0, vary=0)


def shell(colour, deep):
    return (colour, deep, "#fdf0e2")
