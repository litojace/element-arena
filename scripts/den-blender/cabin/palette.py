"""The Snow Cabin's materials: honey logs, fieldstone, dark timber, wool."""
import comickit  # noqa: F401
from kit import hue, timber
from materials import brass, cloth, iron, plain  # noqa: F401

GOLD, HOT, CREAM, GREEN = "#e8b44a", "#cf3345", "#f3e6cb", "#4c9a63"
PINE = ("#2f6b48", "#3d7c54", "#4f8f62")
LOGS = (("#ba8a60", "#976a45"), ("#af8057", "#8c613d"), ("#c3946a", "#a0734c"), ("#a87a52", "#875d3a"))
FLOOR = (("#80604a", "#644735"), ("#775844", "#5c4131"), ("#896853", "#6c4f3c"), ("#70513e", "#563b2c"))
STONES = (("#a99f95", "#8d847b"), ("#bbb0a3", "#a0968a"), ("#968d86", "#7c746e"), ("#c8bca9", "#aca08e"), ("#a3938a", "#877870"))


def log(i=0):
    """Its grain runs along the wall."""
    colour, deep = LOGS[i % 4]
    return timber(colour, deep, worn=0.12, vary=0, bump=0.35)


def cut_end():
    return hue("#ddb27c", second="#c4945c", worn=0.1, vary=0, mottle=0.1, bump=0.15)


def chinking():
    return hue("#c3a783", second="#b19470", mottle=0.12, grain=30, bump=0.35, worn=0, vary=0, rough=1.0)


def floor_boards():
    return [hue(c, second=d, wood="y", worn=0.14, vary=0, mottle=0.12, bump=0.25, rough=0.66) for c, d in FLOOR]


def roof_boards(i=0):
    colour, deep = (("#785440", "#5b3f2f"), ("#704d3a", "#543929"), ("#805c46", "#624534"))[i % 3]
    return hue(colour, second=deep, wood="y", worn=0.10, vary=0, mottle=0.12, bump=0.3)


def cross_log():
    return timber("#8c6243", "#6c482f", worn=0.2, vary=0.02, bump=0.35)


def dark():
    return timber("#6d4329", "#4e2d1a", worn=0.3, vary=0.02, bump=0.3)


def stone(i=0):
    colour, deep = STONES[i % 5]
    return hue(colour, second=deep, mottle=0.16, grain=16, bump=0.45, worn=0.15, vary=0, rough=0.95)


def mortar():
    return hue("#7d736a", second="#6a615a", mottle=0.15, grain=30, bump=0.5, worn=0, vary=0, rough=1.0)


def soot():
    return hue("#3a2d2b", second="#2b2121", mottle=0.2, grain=14, bump=0.4, worn=0, vary=0, rough=1.0)


def needles(i=0):
    return hue(PINE[i % 3], second=PINE[(i + 1) % 3], mottle=0.15, grain=20, bump=0.1, worn=0, vary=0)


def wicker(i=0):
    return hue(("#c79a5c", "#b5874b", "#d4aa6d")[i % 3], second="#9c7038", worn=0.1, vary=0, mottle=0.1, bump=0.15)


def leather():
    return hue("#8f5236", second="#753f28", mottle=0.16, grain=30, bump=0.25, worn=0.15, vary=0, rough=0.55)


def wool(colour, deep=None):
    return cloth(colour, deep, mottle=0.10, grain=40, bump=0.3)


def cone(i=0):
    return hue(("#8a5d3c", "#7b5033")[i % 2], second="#64402a", worn=0.4, vary=0, mottle=0.1)


def snow():
    return hue("#e9eefb", second="#cdd8f3", mottle=0.05, grain=20, bump=0.12, worn=0, vary=0, rough=1.0)


def fur(colour, deep=None):
    return hue(colour, second=deep, mottle=0.08, grain=50, bump=0.25, worn=0, vary=0, rough=1.0)


def bark():
    return hue("#77533a", second="#553a28", mottle=0.22, grain=12, bump=0.7, worn=0.2, vary=0, rough=0.95)
