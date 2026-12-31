"""Where each neon sign stands along the parapet and the color it sheds, for
the signs themselves, the light under them and what the puddles hold of it."""
from . import palette as P

BOWL, PAW, BOLT, MOON = (286, P.ROSE), (628, P.AMBER), (1002, P.CYAN), (1336, P.CYAN)
LAMPS = (BOWL, PAW, BOLT, MOON)


def nearest(x):
    """The sign most nearly behind a point: its place and its color."""
    return min(LAMPS, key=lambda lamp: abs(lamp[0] - x))
