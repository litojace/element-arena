"""A great coil with the current in it: its crown shines blue-white, small
bolts lick round it, and both light the air (the place's HALOS)."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.machines import CROWN, coil, torus
from coilworks.sparks import licks
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow

SHINE = "#86aef4"
AIR = 0.75                                # how strongly it lights the air: Halo's `tubes`


def corona():
    s = Shape("coil-crown", 5).use(P.lit(SHINE, 0.42))
    torus(s, 0.23, 0.089, 1.78)
    s.lathe([(0.02, 1.84), (0.17, 1.84)], 28)
    s.use(P.lit("#eef6ff", 1.1)).ball((0, 0, 1.92), 0.062, n=3)
    return s.mesh()


def stand(seed, at, k, live=True, reach=0.60, many=5, start=0.20, power=14):
    """`reach`: how far its bolts go; `power`: its light on what is near."""
    kit.stand(coil(seed, core=True, live=live), at, k, 0, THING)
    if live:
        x, y, z = at
        kit.stand(corona(), at, k, 0, LAMP)
        licks((x, y - 0.12 * k, z + k * CROWN), reach, "west", 60 + seed, many, start)
        if power:
            glow((x, y - 0.6 * k, z + k * CROWN), power * k * k, "#8fb8ff", 0.25 * k)
