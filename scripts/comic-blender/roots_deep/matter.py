"""What lies in and on the earth down there, in the finale's own colours: the
trail map's are for moonlight, these for one warm lamp."""
import trailkit  # noqa: F401
from kit import hue

pebble = lambda n=0: hue(("#a39a8c", "#8f867c", "#b3a896")[n % 3], second="#6f655e", mottle=0.2, grain=14, bump=0.6, worn=0.35, vary=0)
gem = lambda: hue("#bd7631", second="#814621", rough=0.22, mottle=0.4, grain=7, worn=0.55, vary=0)
green = lambda n=0: hue(("#7d9a50", "#93ad5c", "#688545")[n % 3], second=("#5f7c40", "#7d9a50", "#8aa458")[n % 3], mottle=0.24, grain=34, bump=0.9, worn=0, vary=0)
rootlet = lambda n=0: hue(("#b89c7c", "#a58a6c")[n % 2], second="#8a705a", mottle=0.15, worn=0, vary=0)


def overhead(n=0):
    """The same stone where no lamp reaches it."""
    return hue(("#7d6d62", "#73645c", "#867569")[n % 3], second=("#5d5050", "#65574f", "#6a5b55")[n % 3], mottle=0.22, grain=13, bump=0.55, worn=0.22, vary=0)


def slab_stone(n=0):
    """The Coliseum's floor from underneath, and its oldest blocks: sand stone."""
    return hue(("#b09a7c", "#a38e72", "#bba688")[n % 3], second=("#85725c", "#907c64", "#958268")[n % 3], mottle=0.22, grain=13, bump=0.55, worn=0.30, vary=0)
