"""The stage from its front row (coilworks-screen-front): the deck, its
striped edge, the screen's foot, the band's chairs. Whoever is on the screen
stands behind it; the comic lays the screen's dots over them (dots.py)."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks import palette as P
from kinds import PAVING, THING
from kit import Shape
from lantern_yard.lamps import glow

from . import chairs
from .big_screen import GLASS, RIM
from .views import PANEL

FRONT = PANEL.away_at(868)
HIGH = PANEL.eye - (826 - PANEL.horizon) * FRONT / PANEL.focal
BACK = PANEL.away_at(706, HIGH)
ROW, PITCH = 792, 155                                       # the chairs' feet, one to the next


def deck():
    s = Shape("front-deck", 1)
    half, n, deep = 6.4, 15, 2
    s.use(P.plain("#2b2d42")).box((0, (FRONT + BACK) / 2, HIGH - 0.07), (2 * half, BACK - FRONT - 0.1, 0.03), 0.0)
    for i in range(n):
        for j in range(deep):
            s.use(P.steel(s.rnd.choice((0, 0, 1)))).box((-half + (i + 0.5) * 2 * half / n, FRONT + (j + 0.5) * (BACK - FRONT) / deep, HIGH - 0.025), (2 * half / n - 0.010, (BACK - FRONT) / deep - 0.010, 0.05), 0.008)
    s.use(P.steel(1)).box((0, FRONT, HIGH - 0.012), (2 * half, 0.05, 0.028), 0.008)
    P.hazard(s, -half, half, FRONT + 0.01, 0.0, HIGH - 0.02, 0.20)
    s.use(P.iron()).box((0, FRONT - 0.5, -0.05), (2 * half, 1.0, 0.10), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def foot():
    """The frame's foot, over the glass's, with its bolts."""
    unit, row, wide, tall = GLASS
    k = BACK / PANEL.focal
    s = Shape("screen-foot", 2)
    z = PANEL.eye + (PANEL.horizon - (row + tall + RIM * 0.8)) * k
    s.use(P.steel(2)).box((0, BACK, z), ((wide + 2 * RIM) * k, 0.10, RIM * 1.7 * k), 0.022)
    s.use(P.steel(1))
    for i in range(11):
        s.ball(((i - 5) / 10 * wide * k, BACK - 0.05, z), 0.020, (1, 0.6, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    deck()
    foot()
    away = PANEL.away_at(ROW, HIGH)
    k = PITCH * away / PANEL.focal
    middle = PANEL.spot(1800, away)[0]
    kit.stand(chairs.row(1.0), (middle, away, HIGH), k, index=THING)
    for i in range(5):
        glow((-2.4 + i * 1.2, away - 1.0, 1.7), 12, ("#8fbaff", "#ffc46a")[i % 2], 0.25)
    glow((1.5 * k, away - 0.5, 1.2), 3, "#fff0d2", 0.10)     # on the empty chair
    STORM.light()
    return camera
