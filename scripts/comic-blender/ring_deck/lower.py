"""The lower deck (ring-lower): the wall under the top, its lamps on, the
steel stair up through it, the jars of charge, the instruments, a cable drum."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import decking, plating, sheen
from coilworks import palette as P
from coilworks.machines import CROWN, barrier, coil
from coilworks.props import cable, cap_bank, spool
from coilworks.sparks import licks
from kinds import THING
from kit import Shape
from lantern_yard.lamps import glow

from . import gear
from .views import PANEL

WALL_ROW, TOP_ROW = 602, 366
FAR = PANEL.away_at(WALL_ROW)
TOP = PANEL.eye + (PANEL.horizon - TOP_ROW) * FAR / PANEL.focal
REACH, HALF, FOOT, STEPS = 14.0, 1.18, 15.5, 11            # the stair: half its width, its first riser, its steps
LAMPS = tuple(170 + 452 * i for i in range(8))
COILS = (980, 2620)


def stair(s):
    rise, going = TOP / STEPS, (FAR - FOOT) / STEPS
    for i in range(STEPS):
        y, z = FOOT + i * going, (i + 1) * rise
        s.use(P.steel(2)).box((0, y + going, z - rise / 2 - 0.004), (2 * HALF, 2 * going, rise + 0.012), 0.004)
        s.use(P.steel(1)).box((0, y + going - 0.02, z - 0.012), (2 * HALF + 0.02, 2 * going + 0.04, 0.030), 0.007)
    for side in (-1, 1):
        x = side * (HALF + 0.07)
        for i in range(STEPS):
            y, z = FOOT + i * going, (i + 1) * rise + 0.05
            s.use(P.steel(0)).box((x, y + going, z / 2), (0.12, 2 * going, z), 0.008)
        up = lambda t: (x, FOOT + 0.1 + (FAR - FOOT) * t, TOP * t + rise + 0.05)
        for t in (0.0, 0.33, 0.66, 0.97):
            a = up(t)
            s.use(P.steel(1)).tube([a, (a[0], a[1], a[2] + 0.50)], 0.022, 9)
        hand = [(a[0], a[1], a[2] + 0.50) for a in (up(0.0), up(0.5), up(0.97))]
        s.use(P.copper()).tube(hand, 0.040, 12)
        s.ball(hand[0], 0.052, n=2)
    P.hazard(s, -HALF - 0.13, HALF + 0.13, FOOT - 0.012, 0.0, 0.06, 0.16)


def wall(s):
    clear = HALF + 0.04
    spans = ((-REACH, -clear), (clear, REACH))
    plating.plates(s, spans, FAR, 0.0, TOP)
    plating.edge(s, spans, FAR, TOP)
    for a, b in ((-REACH, -clear - 0.12), (clear + 0.12, REACH)):
        P.hazard(s, a, b, FAR - 0.012, 0.0, 0.10, 0.22)
        barrier(s, a, b, FAR + 0.25, TOP + 0.03, 1.4, 1.4, core=True)
    for unit in LAMPS:
        if abs(unit - 1800) > 330:
            x = PANEL.spot(unit, FAR)[0]
            plating.lamp(s, x, FAR, TOP * 0.66, True, 1.5)
            glow((x, FAR - 0.34, TOP * 0.60), 6, P.BULB, 0.12)


def put(mesh, unit, row, k, turn=0.0):
    """Its foot's near edge on `row`; `k`: units to its unit."""
    away = PANEL.away_at(row)
    x, y = PANEL.spot(unit, away + 0.2 * k)
    return kit.stand(mesh, (x, y, 0), k, turn, THING)


def build(camera, look_only=False):
    decking.lay((-14, 14, 4.2, FAR + 0.05), keep=lambda x, y: abs(x) < y * 0.66 + 1.0)
    s = Shape("ring-lower", 11)
    wall(s)
    stair(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, unit in enumerate(COILS):
        x, y = PANEL.spot(unit, FAR + 1.0)
        kit.stand(coil(4 + i, core=True), (x, y, TOP + 0.03), 1.08, 0, THING)
        licks((x, y - 0.12, TOP + 0.03 + 1.08 * CROWN), 0.60, "west", 80 + i, 4)
    put(cap_bank(5), 2685, 640, 1.85)
    put(gear.rack(3), 3097, 640, 1.06)
    put(gear.stool(1), 3085, 690, 0.66)
    put(spool(cable("#ffc53d"), 4), 3370, 700, 0.78)
    glow((*PANEL.spot(3097, 12.9), 1.0), 1.6, gear.WAVE, 0.2)
    sheen.under(STORM, PANEL)
    return camera
