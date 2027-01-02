"""The platform (coilworks-platform): worn wet slabs up to a striped edge,
the shelter, a lamp for each half of the town."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import lamps, sheen, wet
from coil_town.power import BOTH
from coilworks import palette as P
from kinds import PAVING
from kit import Shape

from . import shelter, stop
from .views import EDGE, PANEL

LAMPS = ((1190, 690, 400, "west", -1), (2960, 690, 400, "east", -1))
POOLS = ((1330, 780, 130), (2520, 748, 170), (3240, 790, 120))


def kerb():
    """A low striped one, so that nobody steps off it."""
    s, far = Shape("platform-kerb", 3), PANEL.away_at(EDGE)
    s.use(P.plain("#33324a")).box((0, far - 0.34, 0.055), (20.2, 0.10, 0.11), 0.014)
    P.hazard(s, -10.1, 10.1, far - 0.398, 0.008, 0.094, 0.30)
    return s.mesh()


def ground():
    far = PANEL.away_at(EDGE)
    wet.slabs((-10, 10, 4.4, far - 0.42), lambda x, y: abs(x) < y * 0.66 + 0.8, seed=75, course=0.62, long=1.1)
    s = Shape("platform-edge", 2)
    n = 22
    for i in range(n):
        s.use(P.steel(s.rnd.choice((0, 1)))).box(((i + 0.5 - n / 2) * 0.92, far - 0.20, -0.05), (0.905, 0.42, 0.14), 0.014)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    kit.stand(kerb(), (0, 0, 0), index=PAVING)


def build(camera, look_only=False):
    ground()
    shelter.stand()
    for unit, row, tall, side, toward in LAMPS:
        lamps.stand(PANEL, unit, row, tall, side, BOTH, toward)
    for i, (unit, row, half) in enumerate(POOLS):
        wet.pool(PANEL, unit, row, half, 95 + i)
    sheen.mirrored(stop.across)
    sheen.under(STORM, PANEL)
    return camera
