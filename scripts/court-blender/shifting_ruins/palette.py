"""Toy Box's colors: cream wool and dusty felts on the rug, honey boards, and
painted wood in six soft primaries."""
from kit import hue, timber

WOOL, WOOL_SHADE, QUILT = "#cfccc3", "#cac6bc", "#bab3a5"
ROAD, ROAD_EDGE, DASH = "#bdbab7", "#b6b3b1", "#d6d2c8"
LAWN, LAWN_LIT = "#a9b78b", "#b5c298"
LEAF, LEAF_LIT = "#86a06a", "#9db37f"
POND, POND_LIT, SHORE = "#8fb0bb", "#a8c5cc", "#cdbd96"
BINDING, BINDING_LIT = "#7f97b0", "#93a9bf"
THREAD, THREAD_ROAD = "#d3cfb6", "#c3bdb4"
BOARDS = "#b38a62", "#bb926a", "#ac835b", "#c09971", "#b0865e"
SEAM = "#7a5636"
MAPLE, MAPLE_LIT, MAPLE_DARK = "#dcb079", "#ecca98", "#a87846"
TRACK, TRACK_DARK = ("#d6c5a9", "#dacab0"), "#c8b08c"
GROOVE, GROOVE_DARK = "#c0a885", "#b59a75"
CREAM = "#f3e7cd"
BRASS, BRASS_DARK = "#d0a04a", "#8a642c"
TEAL, TEAL_LIT, TEAL_DARK = "#6fb0b0", "#93cbc8", "#48868a"
WHEEL, IRON = "#45527a", "#5d5866"
# Painted wood: coral, butter, sky, mint, lilac, peach; each with its shade.
CORAL, BUTTER, SKY, MINT, LILAC, PEACH = range(6)
PAINT = ("#dc6a5c", "#b04a42"), ("#ecb849", "#c08a2c"), ("#5f9ad4", "#3f70a8"), ("#62b48c", "#3f8762"), ("#9a7fd2", "#6f58a6"), ("#ea935a", "#bb6636")


def felt(tone, second=None, **how):
    """Pressed wool: matt, a little fuzzy, never shiny."""
    return hue(tone, second=second or tone, **{"rough": 1.0, "mottle": 0.05, "grain": 30, "bump": 0.35, "worn": 0.0, "vary": 0, **how})


def paint(n, dark=False, **how):
    """Painted wood: a smooth coat, rubbed paler along its edges."""
    lit, deep = PAINT[n]
    return hue(deep if dark else lit, **{"rough": 0.38, "mottle": 0.05, "grain": 18, "bump": 0.06, "worn": 0.45, "vary": 0, "glow": 0.10, **how})


def coat(tone, **how):
    return hue(tone, **{"rough": 0.4, "mottle": 0.05, "grain": 18, "bump": 0.06, "worn": 0.4, "vary": 0, **how})


def facing(tone=CREAM, **how):
    """A pale mark on a side that faces us: the sun from above hardly reaches
    it, so a little light of its own keeps it cream, not tan."""
    return coat(tone, **{"glow": 0.30, **how})


def maple(tone=MAPLE, dark=MAPLE_DARK, **how):
    return timber(tone, dark, **{"rough": 0.55, "vary": 0, "bump": 0.15, "mottle": 0.06, **how})


def brass():
    return hue(BRASS, second=BRASS_DARK, rough=0.3, metal=0.55, mottle=0.08, grain=20, bump=0.05, worn=0.5, vary=0)


def on_wall(tone, second=None, glow=0.30, **how):
    """What faces us along the back wall, where the sun from above only grazes
    it: a little light of its own stands for the room's."""
    return felt(tone, second, **{"glow": glow, "bump": 0.05, "mottle": 0.02, **how})


def white_wood(**how):
    """The room's white joinery: shelf, windows, rails."""
    return coat("#e9e0d0", **{"second": "#dfd4c2", "mottle": 0.03, "glow": 0.25, **how})
