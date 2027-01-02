"""The near rail, wet and close to the eye (coilworks-rail): its worn head,
its web, a bolted joint, the sleepers' ends under it."""
import trailkit  # noqa: F401
import kit
import numpy as np
from coil_hours import STORM
from coil_town import sheen
from coilworks import palette as P
from kinds import THING
from kit import Shape

from .views import PANEL

AWAY, HEAD = 3.0, 828                 # the row of the top of its head's near edge
JOINTS = (1180, 2420)
UNIT = AWAY / PANEL.focal             # one of the picture's units there


def build(camera, look_only=False):
    half = 1900 * UNIT
    up = lambda row: PANEL.eye + (PANEL.horizon - row) * UNIT
    s = Shape("near-rail", 1)
    head = [(-22, 5), (-20, 0), (20, 0), (22, 5), (22, 22), (8, 30), (8, 58), (34, 70), (-34, 70), (-8, 58), (-8, 30), (-22, 22)]
    line = [(AWAY + a * UNIT, up(HEAD + b)) for a, b in head]
    xs = np.linspace(-half, half, 30)
    s.use(P.steel(1)).sheet([[(x, *p) for p in line + line[:1]] for x in xs], smooth=False, both=True)
    for unit in JOINTS:
        x = PANEL.spot(unit, AWAY)[0]
        s.use(P.iron()).box((x, AWAY - 12 * UNIT, up(HEAD + 43)), (190 * UNIT, 10 * UNIT, 25 * UNIT), 3 * UNIT)
        for d in (-66, -22, 22, 66):
            s.use(P.copper()).ball((x + d * UNIT, AWAY - 18 * UNIT, up(HEAD + 43)), 8 * UNIT, (1, 0.7, 1), 2)
    x = -half
    while x < half:
        s.use(P.wood()).box((x, AWAY, up(HEAD + 98)), (200 * UNIT, 0.6, 54 * UNIT), 8 * UNIT)
        x += 330 * UNIT
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    sheen.under(STORM, PANEL, 1.4)
    return camera
