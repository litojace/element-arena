"""The bed's colors. Its bedspread is the one color the champions, Snoozaku's
cream moon and every warning stand well clear of: a dusk indigo, darker than all
of them. Warm wood, cream linen and rose velvet round it."""
import courtkit  # noqa: F401
import kit

QUILT = "#575276", "#534e71", "#5a5579"     # hardly apart: no patch may look lit
ROUND = "#555078", "#595379"
SEAM, THREAD, STITCHED = "#37314f", "#8d86ad", "#7a739b"
BAND = "#4e4769"
LINEN, LINEN_LOW = "#efe6dc", "#cfc4d4"
DEEP, DEEP_LOW = "#4a5aa0", "#6d74b8"       # the evening under the clouds
SKY_LOW, SKY_HIGH = "#c9a0c8", "#4c5298"


def linen(n=0):
    """Pillowcases: cream, pale blue, rose, butter."""
    a, b = (("#efe4d8", "#dfd2cf"), ("#c3cdea", "#aebadf"), ("#d79aa9", "#c68799"), ("#ecce92", "#dcba7c"))[n]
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
    return kit.hue("#575276", second="#4f4a6e", mottle=0.06, worn=0.12, rough=0.95, vary=0, bump=0.12)


def hem():
    return kit.hue("#d9cbd8", second="#c5b6cb", mottle=0.05, worn=0.1, rough=0.95, vary=0)


def wool(pale=False):
    return kit.hue("#f1e6da" if pale else "#6f86bd", second="#dccdc6" if pale else "#5d74ad", mottle=0.08, worn=0.15, rough=1.0, vary=0, bump=0.5)


def glow():
    return kit.hue("#ffdb9a", mottle=0.03, glow=0.8, worn=0, vary=0)


def page():
    return kit.hue("#f4ead8", mottle=0.03, worn=0.05, vary=0)
