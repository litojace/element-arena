"""The Ring's three terraces beside the stair, their lamps out, the copper
pipe on its insulators and a live coil to each side."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.machines import CROWN, barrier, coil
from coilworks.sparks import licks
from kinds import THING
from kit import Shape

from .stair import CHEEK, GOING, HALF, STEPS, TOP
from .views import METER, at

TERRACES = ((6, 0.0, 2.0), (13, 2.0, 3.9), (STEPS, 3.9, TOP))     # behind which step, from, to
PLATE, REACH = 0.71, 22.0
LAMPS = tuple(-25.5 + 5.1 * i for i in range(11))
COILS = 9.5


def terrace(s, start, step, low, high):
    """To both sides of the stair, never through it."""
    clear = (HALF + 0.02) * METER
    _, y, z0 = at(0, low, step * GOING, start)
    z1 = high * METER
    for x in [side * (clear + (i + 0.5) * PLATE) for side in (-1, 1) for i in range(round((REACH - clear) / PLATE))]:
        s.use(P.steel(s.rnd.choice((0, 2, 2)))).box((x, y + 2.0, (z0 + z1) / 2 - 0.02), (PLATE - 0.012, 4.0, z1 - z0 + 0.04), 0.010)
        s.use(P.steel(1))
        for k in range(1, int((z1 - z0) / 0.15)):
            s.ball((x - PLATE / 2 + 0.055, y - 0.002, z0 + k * 0.15), 0.014, (1, 0.6, 1), 1)
    s.use(P.steel(1))
    for side in (-1, 1):
        middle, wide = side * (clear + REACH) / 2, REACH - clear
        s.box((middle, y + 1.9, z1), (wide, 4.0, 0.06), 0.014)
        s.box((middle, y - 0.01, z1 - 0.13), (wide, 0.03, 0.03), 0.008)
    for m in LAMPS:                                          # caged, and out
        if abs(m) > HALF + 3:
            x, z = m * METER, z1 - (z1 - z0) * 0.34
            s.use(P.iron()).box((x, y - 0.03, z + 0.05), (0.13, 0.10, 0.05), 0.010)
            s.use(P.dark_glass()).ball((x, y - 0.05, z), 0.042, n=2)
            s.use(P.iron())
            for u in (-0.03, 0.03):
                s.tube([(x + u, y - 0.09, z + 0.04), (x + u, y - 0.095, z - 0.01), (x + u, y - 0.06, z - 0.05)], 0.005, 5)


def stand(start):
    s = Shape("ring-terraces", 5)
    for spec in TERRACES:
        terrace(s, start, *spec)
    _, foot, _ = at(0, 0, TERRACES[0][0] * GOING, start)
    clear = (HALF + CHEEK + 0.15) * METER
    for a, b in ((-REACH, -clear), (clear, REACH)):
        P.hazard(s, a, b, foot - 0.012, 0.0, 0.085, 0.20)
    _, y, z = at(0, TOP, STEPS * GOING, start)
    for a, b in ((-REACH, -clear), (clear, REACH)):
        barrier(s, a, b, y + 0.15, z + 0.03, 1.15, 1.4, core=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, side in enumerate((-1, 1)):
        spot = (side * COILS * METER, y + 0.75, z + 0.03)
        kit.stand(coil(1 + i, core=True), spot, 1.0, 0, THING)
        licks((spot[0], spot[1] - 0.12, spot[2] + CROWN), 0.55, "west", 70 + i, 4)
