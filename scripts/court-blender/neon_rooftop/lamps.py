"""Where each neon sign stands along the parapet and the color it sheds, for
the signs themselves, the light under them and what the puddles hold of it."""
from . import palette as P

BOWL, PAW, BOLT, MOON = (286, P.ROSE), (628, P.AMBER), (1002, P.CYAN), (1336, P.CYAN)
LAMPS = (BOWL, PAW, BOLT, MOON)
# What still water shows of each sign: a streak under every bright part of it
# (px from the sign's middle, color, how wide).
STREAKS = {
    BOWL: ((-34, P.ROSE, 5), (-5, P.AMBER, 6), (21, P.ROSE, 7), (43, P.CYAN, 4)),
    PAW: ((-31, P.AMBER, 5), (-1, P.AMBER, 9), (30, P.AMBER, 5)),
    BOLT: ((-38, P.CYAN, 6), (1, P.AMBER, 7), (38, P.CYAN, 5)),
    MOON: ((-36, P.CYAN, 7), (-13, P.CYAN, 4), (27, P.ROSE, 6)),
}


def nearest(x):
    """The sign most nearly behind a point."""
    return min(LAMPS, key=lambda lamp: abs(lamp[0] - x))
