"""What more than one den is made of: metal, cloth, and plain paint. A den's
own woods and papers are in its palette.py."""
import comickit  # noqa: F401
from kit import hue


def brass():
    return hue("#e6b550", second="#c98f35", rough=0.32, metal=0.55, mottle=0.08, worn=0.4, vary=0.03)


def iron():
    return hue("#4a3b3c", second="#5d4b49", rough=0.5, metal=0.35, mottle=0.08, worn=0.2, vary=0)


def cloth(colour, deep=None, **how):
    return hue(colour, second=deep, **{"rough": 0.95, "mottle": 0.07, "grain": 60, "bump": 0.12, "worn": 0, "vary": 0, **how})


def plain(colour, **how):
    """Paint, card or plastic, all one colour."""
    return hue(colour, **{"mottle": 0.05, "bump": 0.05, "worn": 0.12, "vary": 0, "rough": 0.7, **how})
