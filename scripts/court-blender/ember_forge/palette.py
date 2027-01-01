"""Sweet Kitchen's colors: warm white marble, honey oak, mint tiles, rose
cupboards, brass; and what stands on the counter, good enough to eat."""
from kit import hue, timber

# The marble: its clouds from cool to warm, its veins, and the brass let into it.
MARBLE, MARBLE_LIT, MARBLE_COOL, MARBLE_WARM = "#d1d0cf", "#dad8d6", "#c4c4c7", "#d3cbc2"
VEIN, VEIN_SOFT = "#a2969a", "#b9b0b2"
BRASS, BRASS_LIT, BRASS_DARK = "#c99b4a", "#f0d389", "#8e6528"
FLOUR, LACE = "#f3efea", "#efe8e0"
HEAT, HEAT_EDGE = "#cdb294", "#a98a6c"     # the stone round a burner, a little toasted
OAK, OAK_LIT, OAK_DARK = "#c8955c", "#e2b67e", "#96683a"


def enamel(tone, second=None, **how):
    """Fired enamel or glazed china: smooth, a soft shine."""
    return hue(tone, second=second, **{"rough": 0.28, "mottle": 0.04, "grain": 20, "bump": 0.03, "worn": 0.25, "vary": 0, **how})


def steel(dark=False):
    return hue("#a19c9c" if dark else "#d6d1cc", second="#857f82" if dark else "#bdb7b3", rough=0.3, metal=0.35, mottle=0.05, grain=30, bump=0.05, worn=0.4, vary=0)


def iron():
    return hue("#4b454b", second="#3b363d", rough=0.6, metal=0.1, mottle=0.12, grain=40, bump=0.25, worn=0.22, vary=0)


def brass():
    return hue(BRASS, second="#b98a3e", rough=0.3, metal=0.35, mottle=0.08, grain=24, bump=0.05, worn=0.5, vary=0)


def cake_board():
    """Gold card: paler than brass, and matt."""
    return hue("#d9b872", second="#cba55c", rough=0.5, metal=0.1, mottle=0.06, grain=30, bump=0.04, worn=0.4, vary=0)


def birch():
    return timber("#e0c79f", "#cfae7e", rough=0.6, mottle=0.06, vary=0, worn=0.3)


def oak(tone=0):
    return timber((OAK, OAK_LIT, "#b9854e")[tone], "#a87442", rough=0.6, vary=0, worn=0.3)

# What is baked: sponge, cream, glazes, and the fruit on top.
SPONGE, CRUST, CREAM, JAM = "#e9b873", "#c98a4a", "#f6e7d3", "#c94a5c"
BERRY, BERRY_LIT, LEAF = "#5a64b4", "#8b93d8", "#6fae5a"
STRAW, STRAW_DARK, CHERRY, SEED = "#e0505a", "#c23a4c", "#d23848", "#f3d58a"
SPRINKLES = "#f58fb2", "#f7cf62", "#7fd6bb", "#ad9af0", "#86c4f2", "#f7f2ea"


def glaze(tone, second=None):
    """Sugar glaze and ceramic: it runs, and it shines."""
    return hue(tone, second=second, rough=0.2, mottle=0.03, grain=16, bump=0.02, worn=0.12, vary=0)


def cream(tone=CREAM, second=None):
    return hue(tone, second=second, rough=0.55, mottle=0.04, grain=30, bump=0.05, worn=0.10, vary=0)


def sponge():
    return hue(SPONGE, second="#dca35c", rough=0.95, mottle=0.14, grain=46, bump=0.6, worn=0.15, vary=0)


def fruit(tone, second):
    return hue(tone, second=second, rough=0.25, mottle=0.06, grain=20, bump=0.04, worn=0.05, vary=0)

# The room: mint tiles, rose cupboards, the sky outside.
TILES = "#b4eddb", "#c0f2e3", "#a8e6d3", "#caf5ea"
GROUT, ROSE, ROSE_LIT, ROSE_DEEP = "#f4faf3", "#eeb0c2", "#f4c3d0", "#c98398"
WALL, PORCELAIN = "#f6e6cf", "#f6efe4"


def lacquer(tone=0):
    """The cupboards' paint."""
    return hue((ROSE, ROSE_LIT, ROSE_DEEP)[tone], second=("#e8a5b8", "#f0b9c8", "#bd768c")[tone], rough=0.45, mottle=0.04, grain=20, bump=0.04, worn=0.35, vary=0)


def china(tone=PORCELAIN):
    return hue(tone, rough=0.22, mottle=0.03, grain=20, bump=0.02, worn=0.15, vary=0)


def plain(tone, **how):
    return hue(tone, **{"rough": 0.8, "mottle": 0.06, "grain": 24, "bump": 0.06, "worn": 0.2, "vary": 0, **how})


def lacquer_white():
    return hue("#f5efe6", second="#ece4d9", rough=0.4, mottle=0.03, grain=20, bump=0.03, worn=0.3, vary=0)


def counter_stone():
    """The marble of the wall's foot and the window's sill."""
    return hue("#f3ede3", second="#e7dfd5", rough=0.3, mottle=0.05, grain=9, bump=0.03, worn=0.35, vary=0)
