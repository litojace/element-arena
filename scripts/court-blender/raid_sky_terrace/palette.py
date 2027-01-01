"""The campsite's colors. Cool dark basalt under everyone's feet: every
champion, Lumiwick's orange and cream, and each fire and warning stand well
clear of it. Warm wood and canvas round it; the glow is only in the crater."""
import courtkit  # noqa: F401
import kit

FLOOR, SEAM = ("#464852", "#444650", "#484a54"), "#23242c"
DEEP, DEEP_LOW = "#6a4c66", "#94637a"      # the evening under the clouds
SKY_LOW, SKY_HIGH = "#e9b9a0", "#8a6a94"


def basalt(n=0):
    a, b = (("#4b4d58", "#41434d"), ("#50515b", "#454650"), ("#474a56", "#3d404b"))[n]
    return kit.hue(a, second=b, mottle=0.10, worn=0.30, rough=0.95, vary=0.03, bump=0.25)


def stone():
    return kit.hue("#77757c", second="#65646d", mottle=0.10, worn=0.25, rough=0.95, vary=0.05, bump=0.3)


def bark():
    return kit.timber("#7a5138", dark="#57382a")


def wood(pale=False):
    return kit.timber("#d9ab74" if pale else "#a8714a", dark="#b98452" if pale else "#7e5036")


def canvas(n=0):
    """Lumiwick's own stripes: cream and orange-red; then the shade inside."""
    a, b = (("#f5e3c4", "#e6d0ae"), ("#d4603c", "#bd5033"), ("#4a3a40", "#3e3138"))[n]
    return kit.hue(a, second=b, mottle=0.05, worn=0.12, rough=0.95, vary=0.01, bump=0.12)


def cloth(n=0):
    """Pack, bedroll, strap."""
    a, b = (("#5f7f86", "#50707a"), ("#d99a4e", "#c6873f"), ("#6d4a38", "#5b3c2e"))[n]
    return kit.hue(a, second=b, mottle=0.06, worn=0.15, rough=0.95, vary=0.01, bump=0.15)


def iron():
    return kit.hue("#3f4046", second="#55565e", mottle=0.08, worn=0.45, rough=0.5, vary=0)


def copper():
    return kit.hue("#c67a4c", second="#dd9a68", mottle=0.07, worn=0.4, rough=0.4, vary=0)


def fire():
    """The lake in the crater."""
    return kit.hue("#ff8a34", second="#e8502a", mottle=0.5, glow=0.9, worn=0, vary=0)


def crust():
    return kit.hue("#4a3440", second="#3a2936", mottle=0.15, worn=0.3, rough=1.0, vary=0.05, bump=0.3)


def rope():
    return kit.hue("#d8c49a", second="#c0a97c", mottle=0.08, worn=0.1, rough=1.0, vary=0)


def sweet():
    return kit.hue("#fff5ea", second="#f3dfd6", mottle=0.03, worn=0.05, rough=1.0, vary=0)


def coal():
    return kit.hue("#ff9a4a", second="#c9482a", mottle=0.3, glow=0.6, worn=0, vary=0)
