"""The Dojo's materials: cedar, dark posts, lacquer, paper, clay, rush mats."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

GOLD, HOT, PAPER = "#e2ab4c", "#d23a48", "#f6ecd6"
INDIGO, INDIGO_DEEP = "#3b4c80", "#2f3d6c"
STRAW = ("#d8ba80", "#bb9558")


def cedar():
    """The lintel, the rails, the screens' frames."""
    return timber("#a87449", "#845634", worn=0.25, vary=0.02, bump=0.25)


def post():
    """The dark posts: their grain runs up, so they are plain in it."""
    return hue("#6d452c", second="#53331f", worn=0.3, vary=0, bump=0.2, mottle=0.16, rough=0.6)


def dark():
    return timber("#6a432b", "#4c2e1c", worn=0.3, vary=0.02, bump=0.25)


def coffer(i=0):
    """The ceiling's panels, their grain turned about from one to the next."""
    return hue(("#bd9062", "#b38658")[i % 2], second="#9a6d45", wood=("y", True)[i % 2], worn=0, vary=0, mottle=0.12, bump=0.25)


def batten(toward=False):
    return hue("#6d452c", second="#55341f", wood="y" if toward else True, worn=0.3, vary=0, mottle=0.1, bump=0.2)


def natural():
    """The alcove's own post, a polished trunk."""
    return hue("#b98a5e", second="#99693f", worn=0.2, vary=0, mottle=0.2, grain=8, bump=0.35, rough=0.5)


def lacquer():
    return hue("#3b231c", second="#2d1a16", rough=0.22, worn=0.25, vary=0, mottle=0.06, bump=0.05)


def shoji():
    """Paper with the day behind it."""
    return hue("#fff8e8", second="#fbefd6", rough=1.0, glow=0.42, mottle=0.03, grain=40, bump=0.05, worn=0, vary=0)


def shadow_on_paper():
    return hue("#d9c99c", second="#d0be8c", rough=1.0, glow=0.30, mottle=0.03, grain=40, bump=0, worn=0, vary=0)


def clay():
    """The alcove's plaster."""
    return hue("#e6d6ab", second="#dbc896", rough=1.0, mottle=0.07, grain=60, bump=0.35, worn=0, vary=0)


def rush(i=0):
    """A mat's weave, along it: the floor's two, then the training mat's two,
    fresher."""
    colour, deep = (("#ccd49c", "#bac385"), ("#c5cd94", "#b3bc7d"), ("#e6ebbb", "#d8dea4"), ("#dfe5b1", "#d0d79a"))[i]
    return hue(colour, second=deep, wood=True, rough=0.95, mottle=0.06, bump=0.35, worn=0, vary=0)


def border():
    return cloth("#46604a", "#3a503e")


def straw(i=0):
    """Pale worked wood: bokken, staffs, drumsticks."""
    return timber(*STRAW, worn=0.15, vary=0.03, bump=0.2)
