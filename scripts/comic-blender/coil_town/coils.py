"""A great coil for the comic: copper and bright steel. With the current in it
the ball on its crown burns blue-white, small bolts lick round it, and both
light the metal and the air (the place's HALOS)."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.machines import CROWN, coil
from coilworks.sparks import licks
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow

from . import key_light

AIR = 0.75                                # how strongly it lights the air: Halo's `tubes`
BALL = 1.92                               # how high the ball is
BLUE = "#7fb0ff"


def ball():
    s = Shape("coil-ball", 5)
    s.use(P.lit("#eef6ff", 1.1)).ball((0, 0, BALL), 0.066, n=3)
    return s.mesh()


def light(at, k, live, wide):
    """What makes its metal shine: a soft lamp from the left; and the current's
    own light on the crown, from over it and before it."""
    x, y, z = at
    key_light.stand((x, y, z + 1.25 * k), (-1.5 * k, -1.7 * k, 0.7 * k), 38 * k * k, wide=1.1 * k)
    if live:
        for dx, dy, dz, power in ((0, -0.10, 0.28, 7.0), (-0.52 * wide, -0.42 * wide, 0.16, 9.0), (0.52 * wide, -0.42 * wide, 0.16, 9.0)):
            glow((x + dx * k, y + dy * k, z + (CROWN + dz) * k), power * k * k, BLUE, 0.05 * k)


def stand(seed, at, k, live=True, reach=0.60, many=5, start=0.20, wide=1.0):
    """`reach`: how far its bolts go; `wide`: how much thicker than tall."""
    size = (k * wide, k * wide, k)
    kit.stand(coil(seed, core=True, live=live, polished=True), at, size, 0, THING)
    light(at, k, live, wide)
    if live:
        x, y, z = at
        kit.stand(ball(), at, k, 0, LAMP)
        licks((x, y - 0.12 * k, z + k * CROWN), reach, "west", 60 + seed, many, start)
