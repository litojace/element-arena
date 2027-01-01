"""The bed's colors. Its bedspread is the one color the champions, Snoozaku's
cream moon and every warning stand well clear of: a dusk indigo, darker than all
of them. Warm wood, cream linen and rose velvet round it."""
import os

import courtkit  # noqa: F401
import kit

# Two dusk blues to choose from: a bluer one and one a little toward violet.
TINTS = {
    "blue": dict(quilt=("#2c4963", "#2b4761", "#2d4b65"), seam="#1a2f40", band="#28435b", thread="#7298af", stitched="#5f83a1", blanket=("#44607f", "#3b5472")),
    "violet": dict(quilt=("#374264", "#364062", "#384367"), seam="#222a42", band="#323c5c", thread="#7c8faf", stitched="#6a7ca0", blanket=("#585a84", "#4c4e77")),
}
TINT = TINTS[os.environ.get("DECK_TINT", "blue")]
LINEN, LINEN_LOW = "#efe6dc", "#cfc4d4"
DEEP, DEEP_LOW = "#4a5aa0", "#6d74b8"       # the evening under the clouds
SKY_LOW, SKY_HIGH = "#c9a0c8", "#4c5298"


def linen(n=0):
    """Pillowcases: cream, pale blue, rose, butter."""
    a, b = (("#fff2dc", "#f3e2cf"), ("#c6d6e8", "#b2c6dd"), ("#d79aa9", "#c68799"), ("#ecce92", "#dcba7c"))[n]
    return kit.hue(a, second=b, mottle=0.05, worn=0.10, rough=0.95, vary=0.02, bump=0.12)


def piping(n=0):
    return kit.hue(("#c9a8b4", "#f0e8e0", "#f4dcd2", "#fff0cf")[n], mottle=0.04, worn=0.05, rough=0.9, vary=0)


def velvet():
    return kit.hue("#a8647c", second="#955670", mottle=0.07, worn=0.18, rough=0.9, vary=0.02, bump=0.12)


def wood(dark=False):
    return kit.timber("#9a6848" if dark else "#b98058", dark="#744a38" if dark else "#8f5f44")


def brass():
    return kit.hue("#d0a050", second="#eecb76", rough=0.4, mottle=0.06, worn=0.4, vary=0)


def blanket():
    return kit.hue(TINT["blanket"][0], second=TINT["blanket"][1], mottle=0.06, worn=0.12, rough=0.95, vary=0, bump=0.12)


def hem():
    return kit.hue("#d9cbd8", second="#c5b6cb", mottle=0.05, worn=0.1, rough=0.95, vary=0)


def wool(pale=False):
    return kit.hue("#f1e6da" if pale else "#6f86bd", second="#dccdc6" if pale else "#5d74ad", mottle=0.08, worn=0.15, rough=1.0, vary=0, bump=0.5)


def felt():
    """Inside a slipper."""
    return kit.hue("#8f6f92", second="#7d5f82", mottle=0.08, worn=0, rough=1.0, vary=0, bump=0.4)


def glow():
    return kit.hue("#ffdb9a", mottle=0.03, glow=0.8, worn=0, vary=0)


def page():
    return kit.hue("#f4ead8", mottle=0.03, worn=0.05, vary=0)
