"""The Ring's three terraces beside the stair, their lamps out, the copper
pipe on its insulators and a live coil to each side."""
import trailkit  # noqa: F401
import kit
from coil_town import plating
from coilworks import palette as P
from coilworks.machines import CROWN, barrier, coil
from coilworks.sparks import licks
from kinds import THING
from kit import Shape

from .stair import CHEEK, GOING, HALF, STEPS, TOP
from .views import METER, at

TERRACES = ((6, 0.0, 2.0), (13, 2.0, 3.9), (STEPS, 3.9, TOP))     # behind which step, from, to
REACH = 22.0
LAMPS = tuple(-25.5 + 5.1 * i for i in range(11))
COILS = 9.5


def terrace(s, start, step, low, high):
    """To both sides of the stair, never through it."""
    clear = (HALF + 0.02) * METER
    spans = ((-REACH, -clear), (clear, REACH))
    _, y, z0 = at(0, low, step * GOING, start)
    z1 = high * METER
    plating.plates(s, spans, y, z0, z1)
    plating.edge(s, spans, y, z1)
    for m in LAMPS:                                          # out
        if abs(m) > HALF + 3:
            plating.lamp(s, m * METER, y, z1 - (z1 - z0) * 0.34)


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
