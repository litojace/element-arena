"""The Ring's top (ring-top): the deck, the copper ring let into it, the
barrier with the town's roofs past it, a great coil to each side. Silent: its
current is `top_live`."""
import math

import trailkit  # noqa: F401
import kit
from coil_hours import EAST_LIGHT, STORM, WEST_LIGHT
from coil_sky import roofs
from coil_town import decking, plating, sheen
from coil_town.power import BOTH
from coilworks import palette as P
from coilworks.machines import CROWN, barrier, coil
from coilworks.sparks import licks
from kinds import THING
from kit import TAU, Shape, hue
from lantern_yard.lamps import glow

from .views import PANEL

FAR = PANEL.away_at(604)                                    # where the parapet stands on the deck
PARAPET = PANEL.eye + (PANEL.horizon - 522) * FAR / PANEL.focal
COILS, COIL_ROW, SIZE = (560, 3040), 657, 1.16
# The copper ring, near edge on row 844 and far one on 648.
NEAR, BACK, ACROSS = PANEL.away_at(844), PANEL.away_at(648), 3.5


BRIGHT = hue("#ffb678", second="#ffd09c", rough=0.30, metal=0.0, mottle=0.08, worn=0.3, vary=0)      # worn bright by the current


def ring(s):
    middle, deep = (NEAR + BACK) / 2, (BACK - NEAR) / 2
    around = lambda k, z: [(ACROSS * k * math.cos(a), middle + deep * k * math.sin(a), z) for a in (TAU * i / 160 for i in range(161))]
    for k, wide, metal in ((1.0, 0.105, P.copper(True)), (1.0, 0.072, BRIGHT), (0.84, 0.026, BRIGHT)):
        s.use(metal)
        for u in range(-3, 4):                              # a flat band, laid as strands side by side
            s.tube(around(k + u / 3 * wide / ACROSS, 0.004 if wide > 0.1 else 0.012), wide / 5, 6, about=(0, 0, 1))
    for i in range(24):                                     # the clamps that hold it
        a = TAU * (i + 0.5) / 24
        s.use(P.steel(1)).box((ACROSS * math.cos(a), middle + deep * math.sin(a), 0.016), (0.10, 0.24, 0.022), 0.006, (0, 0, a - math.pi / 2))


def places():
    away = PANEL.away_at(COIL_ROW) + 0.25 * SIZE
    return [PANEL.spot(unit, away) for unit in COILS]


def stand(live):
    decking.lay((-14, 14, 4.2, FAR + 0.05), keep=lambda x, y: abs(x) < y * 0.66 + 1.0)
    s = Shape("ring-top", 12)
    spans = ((-14.0, 14.0),)
    s.use(P.steel(2))
    plating.plates(s, spans, FAR, 0.0, PARAPET)
    s.use(P.steel(1)).box((0, FAR + 0.12, PARAPET), (28, 0.34, 0.05), 0.012)
    P.hazard(s, -14, 14, FAR - 0.012, 0.0, 0.055, 0.20)
    barrier(s, -14, 14, FAR + 0.12, PARAPET + 0.02, 1.0, 1.35, core=True)
    ring(s)
    for (x, y), side in zip(places(), (1, -1)):
        edge = shoulder(side)
        s.use(P.copper()).tube([(x + side * 0.30, y - 0.26, 0.10), (x + side * 0.36, y - 0.40, 0.03), edge], 0.024, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, (x, y) in enumerate(places()):
        kit.stand(coil(2 + i, core=True, live=live), (x, y, 0), SIZE, 0, THING)
        glow((x + (0.9 if i else -0.9), y - 2.6, 3.0), 90, (WEST_LIGHT, EAST_LIGHT)[i], 0.5)      # its side's storm on it
        if live:
            licks((x, y - 0.14, SIZE * CROWN), 0.62, "west", 90 + i, 6)
            glow((x, y - 0.7, SIZE * CROWN + 0.1), 30, "#8fb8ff", 0.25)
    roofs.town(PANEL, BOTH, 540, 1.5)
    sheen.under(STORM, PANEL, 1.4)


def shoulder(side):
    """Where a coil's strap meets the ring: at its shoulder, nearest the coil."""
    a = math.radians(142 if side > 0 else 38)
    return (ACROSS * math.cos(a), (NEAR + BACK) / 2 + (BACK - NEAR) / 2 * math.sin(a), 0.02)


def build(camera, look_only=False):
    stand(False)
    return camera
