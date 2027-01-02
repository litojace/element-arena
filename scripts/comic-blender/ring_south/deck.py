"""The deck at the head of the south stair (ring-stair), its copper barrier,
the chair, the stair going down to the right; and what carries them."""
import trailkit  # noqa: F401
import kit
from coil_hours import DAWN
from coil_town import decking
from coil_works.chairs import chair
from coilworks import palette as P
from coilworks.machines import barrier
from kinds import THING
from kit import Shape

from .views import PANEL

# The deck from its edge near us to its barrier; the feet's own row, 684, is
# where the steps are measured: 80 along and 32.4 down in the picture, and go on out of it.
NEAR, FAR, FEET = PANEL.away_at(719), PANEL.away_at(614), PANEL.away_at(684)
UNIT = FEET / PANEL.focal
HEAD, GOING, RISE, STEPS = (2380 - 1800) * UNIT, 80 * UNIT, 32.4 * UNIT, 26
LEFT, LOW = -7.5, -3.2
CHAIR = (1090, 675, 0.60)                                   # across, its feet's row, its size
GOLD = "#f4c443"
ASKEW = 0.22                                                # the Ring has corners: its south edge runs off to the right, so every riser shows


def edge(y):
    """Where the deck ends and the stair begins, that far away."""
    return HEAD + ASKEW * (y - FEET)


def deck(s):
    end = edge(NEAR)
    s.use(P.steel(2)).box(((LEFT + end) / 2, NEAR + 0.05, LOW / 2 - 0.05), (end - LEFT, 0.10, -LOW), 0.01)
    n = 13
    for i in range(n):                                      # its wall, in plates
        wide = (end - LEFT) / n
        s.use(P.steel(s.rnd.choice((0, 2)))).box((LEFT + (i + 0.5) * wide, NEAR - 0.008, LOW / 2 - 0.10), (wide - 0.014, 0.04, -LOW), 0.010)
        s.use(P.steel(1))
        for k in range(8):
            s.ball((LEFT + i * wide + 0.05, NEAR - 0.030, -0.20 - k * 0.15), 0.012, (1, 0.6, 1), 1)
    P.hazard(s, LEFT, end, NEAR - 0.034, -0.10, 0.088, 0.20)
    s.use(P.steel(1)).box(((LEFT + end) / 2, NEAR + 0.02, -0.005), (end - LEFT, 0.11, 0.022), 0.006)
    barrier(s, 2 * LEFT, edge(FAR) - 0.12, FAR, 0.0, 1.45, 1.35, core=True)


def steps(s):
    """Broad steps, a worn yellow strip along each edge."""
    deep, middle = FAR - NEAR, (NEAR + FAR) / 2
    yellow = kit.hue(GOLD, second="#fbdc7a", rough=0.55, mottle=0.25, worn=0.5, vary=0)
    s.use(P.steel(1)).box((HEAD - 0.17, middle, -RISE / 2 + 0.003), (0.34, deep, RISE), 0.006)      # the deck's end, over its boards' ends
    s.use(yellow).box((HEAD - 0.035, middle, 0.004), (0.07, deep, 0.014), 0.004)
    for i in range(STEPS):
        x, z = HEAD + (i + 0.5) * GOING, -(i + 1) * RISE
        s.use(P.steel(2)).box((x, middle, z / 2 + LOW / 2 - 0.4), (GOING + 0.004, deep, z - LOW + 0.8), 0.002)
        s.use(P.steel((0, 1)[i % 2])).box((x + 0.004, middle, z - 0.010), (GOING + 0.02, deep + 0.03, 0.024), 0.006)
        s.use(yellow).box((x + GOING / 2 - 0.030, middle, z + 0.004), (0.062, deep + 0.032, 0.014), 0.004)
        s.use(P.steel(1)).ball((x, NEAR - 0.004, z - 0.16), 0.013, (1, 0.6, 1), 1)


def handrail(s):
    """Down the stair's far side, a post on every second tread."""
    y, tall = FAR - 0.08, 0.72
    at = lambda i: (HEAD + (i + 0.5) * GOING, y, -(i + 1) * RISE)
    top = lambda i: (at(i)[0], y, at(i)[2] + tall)
    for i in range(-1, STEPS, 2):
        x, _, z = at(i)
        s.use(P.steel(1)).box((x, y, z + 0.02), (0.15, 0.15, 0.04), 0.008)
        s.use(P.steel(0)).tube([(x, y, z), (x, y, z + tall)], 0.030, 10)
    s.use(P.copper()).tube([(top(-1)[0] - 0.12, y, top(-1)[2] + 0.02), top(-1), top(STEPS - 1)], 0.058, 14)
    s.ball((top(-1)[0] - 0.12, y, top(-1)[2] + 0.02), 0.075, n=2)


def askew(mesh):
    """Turned to run along the deck's own edge."""
    for v in mesh.vertices:
        v.co.x += ASKEW * (v.co.y - FEET)
    return mesh


def build(camera, look_only=False):
    decking.lay((2 * LEFT, edge(FAR), NEAR, FAR + 0.3), end=edge, rough=decking.DRY)
    s = Shape("south-stair", 17)
    deck(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = Shape("south-steps", 18)
    steps(s)
    handrail(s)
    kit.stand(askew(s.mesh()), (0, 0, 0), index=THING)
    unit, row, k = CHAIR
    seat = Shape("chair", 2)
    chair(seat, 0.0, False)
    away = PANEL.away_at(row)
    kit.stand(seat.mesh(), (*PANEL.spot(unit, away + 0.26 * k), 0), k, 0, THING)
    DAWN.light()
    return camera
