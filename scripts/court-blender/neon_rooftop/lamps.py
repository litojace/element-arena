"""Where each neon sign stands along the parapet and the color it sheds, for
the signs themselves, the light under them and what the puddles hold of it."""
from . import palette as P

BOWL, PAW, BOLT, MOON = (286, P.ROSE), (628, P.AMBER), (1002, P.CYAN), (1336, P.CYAN)
LAMPS = (BOWL, PAW, BOLT, MOON)
# What still water shows of each sign: a streak under every bright part of it
# (px from the sign's middle, color, how wide).
STREAKS = {
    BOWL: ((-26, P.ROSE, 2.6), (-3, P.AMBER, 1.6), (15, P.ROSE, 2.2)),
    PAW: ((-19, P.AMBER, 1.7), (2, P.AMBER, 2.8), (24, P.AMBER, 1.6)),
    BOLT: ((-34, P.CYAN, 2.6), (1, P.AMBER, 1.8), (-24, P.CYAN, 1.4)),
    MOON: ((-30, P.CYAN, 2.8), (-12, P.CYAN, 1.6), (27, P.ROSE, 2.2)),
}


def nearest(x):
    """The sign most nearly behind a point."""
    return min(LAMPS, key=lambda lamp: abs(lamp[0] - x))
