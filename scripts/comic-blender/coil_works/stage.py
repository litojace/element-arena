"""The band's stage on the works' floor: its deck, the sound desk, the eight
chairs, the screen over them. Measured in the picture, then built where it
stands."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow

from . import chairs, rig
from .views import PANEL

FRONT, HIGH = PANEL.away_at(684), 0.31                       # its front's foot, how high the deck lies
BACK = FRONT + 4.1
HALF = 810 * FRONT / PANEL.focal
SCREEN = {"box": (1350, 141, 900, 166), "bars": (1395, 180, 810, 107)}
CHAIRS_ROW, PITCH = 556, 147


def across(unit, away):
    return (unit - 1800) * away / PANEL.focal


def height(row, away):
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def deck(s):
    n, deep = 9, 3
    s.use(P.plain("#2b2d42")).box((0, (FRONT + BACK) / 2, HIGH - 0.06), (2 * HALF - 0.1, BACK - FRONT - 0.1, 0.03), 0.0)     # what the joints show
    for i in range(n):
        for j in range(deep):
            s.use(P.steel(s.rnd.choice((0, 0, 1)))).box((-HALF + (i + 0.5) * 2 * HALF / n, FRONT + (j + 0.5) * (BACK - FRONT) / deep, HIGH - 0.025), (2 * HALF / n - 0.012, (BACK - FRONT) / deep - 0.012, 0.05), 0.008)
    s.use(P.iron()).box((0, (FRONT + BACK) / 2, HIGH / 2 - 0.03), (2 * HALF - 0.04, BACK - FRONT - 0.04, HIGH - 0.06), 0.01)
    P.hazard(s, -HALF, HALF, FRONT + 0.01, 0.0, HIGH - 0.05, 0.46)
    s.use(P.steel(1)).box((0, FRONT + 0.01, HIGH - 0.02), (2 * HALF + 0.05, 0.08, 0.045), 0.012)


def desk(s):
    """The night shift's decks, blue and gold."""
    y = FRONT + 0.95
    x, k = across(1200, y), 225 * y / PANEL.focal
    s.move((x, y, HIGH), (0, 0, 0), k)
    s.use(P.plain("#343c68", second="#4d588e", rough=0.4)).box((0, 0.2, 0.31), (1.0, 0.5, 0.62), 0.035)
    for z, col in ((0.40, P.EAST), (0.46, P.WEST)):
        s.use(P.lit(col, 0.7)).box((0, -0.056, z), (0.98, 0.012, 0.024), 0.004)
    s.use(P.iron())
    for u in (-0.24, 0.24):                                 # its loudspeakers
        s.ball((u, -0.05, 0.19), 0.125, (1, 0.16, 1), 3)
    s.use(P.plain("#262b4c", rough=0.35)).box((0, 0.18, 0.655), (1.10, 0.62, 0.07), 0.025, (0.20, 0, 0))
    for u, col in ((-0.27, P.WEST), (0.27, P.EAST)):
        s.move((x + u * k, y + 0.18 * k, HIGH + 0.655 * k), (0.20, 0, 0), k)
        s.use(P.plain("#1d2040", rough=0.2)).lathe([(0.001, 0.060), (0.19, 0.060), (0.20, 0.052), (0.20, 0.035)], 34, close=False)
        s.use(P.steel(2)).lathe([(0.125, 0.0615), (0.130, 0.0635), (0.135, 0.0615)], 34, close=False)
        s.use(P.lit(col, 0.9)).lathe([(0.001, 0.066), (0.06, 0.066), (0.06, 0.06)], 24, close=False)
    s.move()


def screen(s, colours=None):
    y = BACK + 0.10
    unit, row, wide, tall = SCREEN["box"]
    x0, x1 = across(unit, y), across(unit + wide, y)
    z0, z1 = height(row + tall, y), height(row, y)
    if not colours:
        s.use(P.steel(2)).box((0, y + 0.06, (z0 + z1) / 2), (x1 - x0 + 0.12, 0.14, z1 - z0 + 0.12), 0.045)
        s.use(hue("#1b2146", second="#283162", rough=0.16, mottle=0.15, worn=0, vary=0)).box((0, y - 0.02, (z0 + z1) / 2), (x1 - x0, 0.05, z1 - z0), 0.030)
    unit, row, wide, tall = SCREEN["bars"]
    rig.bars(s, across(unit, y - 0.06), wide * (y - 0.06) / PANEL.focal, y - 0.06, height(row + tall, y - 0.06), tall * (y - 0.06) / PANEL.focal, colours or rig.music)


def frame(s):
    y = FRONT + 2.6
    half = 712 * y / PANEL.focal
    top = height(110, y)
    for u in (-1, 1):
        rig.post(s, u * half, y, HIGH, top, 0.17)
    rig.bar(s, half + 0.24, y, top, 30 * y / PANEL.focal)
    for i in range(6):
        rig.lamp(s, (i - 2.5) / 2.5 * half * 0.895, y, height(162, y), 0.068, ("#a9c9ff", P.BULB)[i % 2])


def lights():
    for i in range(5):
        glow((-2.6 + i * 1.3, FRONT + 1.3, 1.9), 26, ("#8fbaff", "#ffc46a")[i % 2], 0.25)
    y = PANEL.away_at(CHAIRS_ROW, HIGH)
    glow((1.5 * PITCH * y / PANEL.focal + 0.2, y - 0.5, 1.5), 7, "#fff0d2", 0.12)       # on the empty chair
    glow((0, FRONT - 1.4, 1.3), 14, "#ffcf8c", 0.5)


def stand():
    s = Shape("works-stage", 3)
    for part in (deck, desk, screen, frame):
        part(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    y = PANEL.away_at(CHAIRS_ROW, HIGH)
    k = PITCH * y / PANEL.focal
    middle = across(1405 + 3.7 * PITCH, y)
    kit.stand(chairs.row(1.0), (middle, y, HIGH), k, index=THING)
    lights()
