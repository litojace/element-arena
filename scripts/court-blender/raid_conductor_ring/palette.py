"""The roof's colors by night: copper gone green, with an umbrella of plates that
have not, dark and dull enough to stay clear of both pads (gold and pale
blue) and of every warning; brass, slate and warm stone round it."""
import courtkit  # noqa: F401
import kit

FLOOR, SEAM = ("#395048", "#364c44", "#3d554c", "#3a4f49", "#3c5147"), "#182522"
PANELS = "#4e4233", "#4a3e31", "#534636"    # the umbrella's eight: copper, muted
SHEEN, FOLDED = "#8b9a9c", "#b08a62"           # cool sky along them, and their folded ribs
VERDIGRIS = "#6aa890"                       # old runs along the seams
BARE, WORN = "#82603f", 0.60                # copper where metal rubs on metal, how much at most
EDGE = "#b8935c"                            # the polished edge of a fold, a rivet, a rib
DEEP, DEEP_LOW, DEEP_CLEAR = "#161e38", "#202b4c", "#1c2452"
SKY_RAIN, SKY_CLEAR = "#2c3956", "#2e3a78"


def copper(n=0):
    a, b = (("#4f7d70", "#3f6a60"), ("#5b8a7b", "#47746a"))[n]
    return kit.hue(a, second=b, mottle=0.14, worn=0.25, rough=0.6, vary=0.02, bump=0.15)


def brass():
    return kit.hue("#c79a4c", second="#a87a36", mottle=0.08, worn=0.35, rough=0.4, vary=0.01)


def iron():
    return kit.hue("#39404c", second="#4a525f", mottle=0.08, worn=0.4, rough=0.5, vary=0)


def stone(n=0):
    a, b = (("#a7978a", "#8f8176"), ("#8d7f76", "#786c66"))[n]
    return kit.hue(a, second=b, mottle=0.12, worn=0.25, rough=0.95, vary=0.02, bump=0.25)


def slate():
    return kit.hue("#56606e", second="#47515f", mottle=0.12, worn=0.2, rough=0.8, vary=0.04, bump=0.2)


def glass():
    """Windows with the evening's concert behind them."""
    return kit.hue("#ffd48a", second="#f0aa58", mottle=0.15, glow=0.55, worn=0, vary=0)


def paper():
    return kit.hue("#f3ead6", second="#e2d6bd", mottle=0.03, worn=0.05, rough=1.0, vary=0)


def dark():
    return kit.hue("#1f242e", second="#191d26", mottle=0.05, worn=0, rough=1.0, vary=0)


def lacquer():
    """A music stand's desk: black, and not shiny."""
    return kit.hue("#262b36", second="#2e3440", mottle=0.05, worn=0.12, rough=1.0, vary=0)


def cloth(whose, inside=0):
    """An umbrella's: the Storm Twins' calm blue and yellow, dulled by the rain."""
    a, b = {"blue": (("#4f78b8", "#3f639f"), ("#35507f", "#2c446f")), "yellow": (("#e2ad3e", "#c98f2e"), ("#a8782c", "#936724"))}[whose][inside]
    return kit.hue(a, second=b, mottle=0.08, worn=0.1, rough=0.8, vary=0)


def wood():
    return kit.hue("#a8602e", second="#86481f", mottle=0.10, worn=0.3, rough=0.6, vary=0.01)


def velvet():
    return kit.hue("#7a3550", second="#642a42", mottle=0.06, worn=0.05, rough=1.0, vary=0)


def tin():
    return kit.hue("#8d99a6", second="#74808e", mottle=0.10, worn=0.35, rough=0.5, vary=0.01)


def water():
    """A puddle: still, with the night sky in it."""
    return kit.hue("#4d6088", second="#3f5078", mottle=0.22, glow=0.04, worn=0, rough=0.35, vary=0)
