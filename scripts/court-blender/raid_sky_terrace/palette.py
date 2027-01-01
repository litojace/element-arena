"""The campsite's colors. Cool dark basalt under everyone's feet: every
champion, Lumiwick's orange and cream, and each fire and warning stand well
clear of it. Warm wood and canvas round it; the glow is only in the crater."""
import courtkit  # noqa: F401
import kit

FLOOR, SEAM = ("#1d2625", "#1b2423", "#202928"), "#0e1216"
LIT = "#4b5a68"      # where the sky catches a top's worn lip
ASH = "#8a8078"
GRASS = ("#8c8560", "#6f7458", "#a39468")
PETALS = ("#e2d6c4", "#b9a7cf", "#d9b878")
PRINT = "#7d756d"     # dust off a sole
DEEP, DEEP_LOW = "#6a4c66", "#94637a"      # the evening under the clouds
SKY_LOW, SKY_HIGH = "#e9b9a0", "#8a6a94"


def basalt(n=0):
    a, b = (("#303b43", "#273139"), ("#343f47", "#2b353d"), ("#2d373f", "#242d35"))[n]
    return kit.hue(a, second=b, mottle=0.10, worn=0.30, rough=0.95, vary=0.03, bump=0.25)


def earth(n=0):
    """Trodden earth and ash, where the camp is: paler and warmer than the floor."""
    a, b = (("#7a6f60", "#665d52"), ("#817565", "#6d6357"), ("#74695b", "#61584e"))[n]
    return kit.hue(a, second=b, mottle=0.16, worn=0.15, rough=1.0, vary=0.03, bump=0.3)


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
    return kit.hue("#ff8a34", second="#d8481f", mottle=0.5, glow=0.8, worn=0, vary=0)


def crust():
    return kit.hue("#43303a", second="#2f222d", mottle=0.25, worn=0.3, rough=1.0, vary=0.05, bump=0.3)


def leaf(n=0):
    """Moss, fern, and the dry grass between the stones."""
    a, b = (("#66744a", "#4f5f3c"), ("#6f9a5c", "#4b7a4a"), ("#b3a968", "#8d9156"))[n]
    return kit.hue(a, second=b, mottle=0.25, worn=0.25, rough=1.0, vary=0.06, bump=0.2)


def snack(n=0):
    """Baked biscuit, chocolate."""
    a, b = (("#d9a15e", "#bd8346"), ("#6b4230", "#563425"))[n]
    return kit.hue(a, second=b, mottle=0.10, worn=0.2, rough=0.9, vary=0.03, bump=0.15)


def tin():
    return kit.hue("#8fb0b4", second="#a9c6c8", mottle=0.05, worn=0.4, rough=0.45, vary=0)


def water():
    return kit.hue("#5d93a8", second="#8fc0cc", mottle=0.15, worn=0, rough=0.15, vary=0)


def rope():
    return kit.hue("#d8c49a", second="#c0a97c", mottle=0.08, worn=0.1, rough=1.0, vary=0)


def sweet():
    return kit.hue("#fff5ea", second="#f3dfd6", mottle=0.03, worn=0.05, rough=1.0, vary=0)


def coal():
    return kit.hue("#e8803c", second="#8f3a28", mottle=0.45, glow=0.35, worn=0, vary=0)
