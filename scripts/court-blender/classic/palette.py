"""Bamboo Dojo's materials: honey cedar underfoot, dark posts, lacquer, gold
leaf, paper with the day behind it, mossy granite, white gravel, and the
grove's greens. The same family as the Lobby's own Dojo."""
import courtkit  # noqa: F401
from kit import hue, timber

# The deck's boards, from the deepest to the palest, and what lies between them.
BOARDS = "#ad7848", "#ba8654", "#c69361", "#d1a16f"
GRAIN, GRAIN_LIT = "#94683c", "#dfba80"
KNOT = "#7a5236"
SEAM, LIP = "#4f3222", "#e6c088"
EDGE_BOARD, EDGE_GRAIN = "#8a5f41", "#6f4a32"
PEG = "#6b4730"
INK = "#33251f"
INLAY, INLAY_GRAIN = "#7c5439", "#64422d"   # the line round the training field
SUNLIT = "#fff0cc"     # the morning light that falls across the boards
SHADE = "#8a8379"      # leaves between the sun and the boards: cooler, not only darker
GRAVEL, GRAVEL_LIT, GRAVEL_DEEP = "#b9ad97", "#cdc2ab", "#998d78"
MOSS, MOSS_LIT, MOSS_DEEP, LITTER = "#61793d", "#81964d", "#43592f", "#9a8452"

LEAF = "#4d8238", "#6fa24b", "#9cc468"
LEAF_YOUNG = "#62a044", "#8ac258", "#badd7e"
LEAF_DARK = "#335f31", "#4a7c3c", "#6d9c4c"
PETAL = "#f6c3cf", "#fbdde2"


def cedar(n=0):
    return timber(("#a87449", "#b68255", "#986640")[n % 3], "#845634", worn=0.25, vary=0, bump=0.25)


def post():
    """Dark posts: their grain runs up, so they are plain in it."""
    return hue("#6d452c", second="#53331f", worn=0.35, vary=0, bump=0.2, rough=0.6)


def dark():
    return timber("#6a432b", "#4c2e1c", worn=0.35, vary=0, bump=0.25)


def lacquer():
    return hue("#3b231c", second="#2d1a16", rough=0.35, worn=0.08, vary=0, mottle=0.06, bump=0.05)


def brass():
    return hue("#e6b550", second="#c98f35", rough=0.32, metal=0.45, mottle=0.08, worn=0.4, vary=0)


def iron():
    return hue("#4a3b3c", second="#5d4b49", rough=0.5, metal=0.3, mottle=0.08, worn=0.3, vary=0)


def gold(n=0):
    """Gold leaf: laid in squares, no two quite alike."""
    return hue(("#f0cf84", "#eac677", "#f5d995", "#e5bd6b")[n % 4], second="#e0b665", rough=0.45, metal=0.15, mottle=0.06, worn=0, vary=0, bump=0.05)


def paper():
    """Paper with the day behind it."""
    return hue("#fff8e8", second="#fbefd6", rough=1.0, glow=0.48, mottle=0.03, grain=40, bump=0.05, worn=0, vary=0)


def paper_shade():
    return hue("#d9c99c", second="#d0be8c", rough=1.0, glow=0.28, mottle=0.03, grain=40, bump=0, worn=0, vary=0)


def clay():
    return hue("#dcc898", second="#cfb986", rough=1.0, mottle=0.07, grain=60, bump=0.35, worn=0, vary=0)


def plaster():
    return hue("#efe6d2", second="#ddd0b8", rough=1.0, mottle=0.08, grain=40, bump=0.2, worn=0, vary=0)


def granite(n=0, moss=0.0):
    colour, second = (("#a9ab9e", "#93968a"), ("#989b8f", "#83867b"), ("#b8b9ab", "#a2a497"))[n % 3]
    how = dict(moss="#7d9449", mossy=moss) if moss else {}
    return hue(colour, second=second, grain=22, mottle=0.14, bump=0.4, worn=0.45, vary=0, **how)


def flame():
    """Oiled paper with a small fire behind it."""
    return hue("#ffc062", second="#ffe09a", rough=0.7, glow=2.4, mottle=0.06, worn=0, vary=0)


def red_paper():
    return hue("#da3443", second="#c62a3a", rough=0.75, glow=0.10, mottle=0.06, grain=30, bump=0.08, worn=0, vary=0)


def tile(n=0):
    return hue(("#6d8093", "#788c9f", "#617385")[n % 3], second="#566779", rough=0.45, mottle=0.12, worn=0.35, vary=0)


def cloth(colour, deep=None):
    return hue(colour, second=deep, rough=0.95, mottle=0.07, grain=60, bump=0.12, worn=0, vary=0)


def plain(colour, second=None, **how):
    return hue(colour, second=second, **{"mottle": 0.06, "bump": 0.06, "worn": 0.12, "vary": 0, "rough": 0.8, **how})


def culm(n=0):
    return hue(("#7fa04c", "#93ae58", "#6a8c43", "#a9b866")[n % 4], second=("#688a40", "#7c9a4a", "#55773a", "#8fa253")[n % 4], rough=0.5, mottle=0.10, worn=0, vary=0.10, bump=0.05)


def joint():
    return hue("#cdd29a", second="#b7c084", worn=0, vary=0)
