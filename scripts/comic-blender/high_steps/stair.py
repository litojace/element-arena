"""The foot of the Terrace stair (high-steps-stair): broad steps up through the
last cliff, cold braziers each side of their foot and of their head."""
import trailkit  # noqa: F401
import kit
import numpy as np
import peaks_ash
from hearth_town import stuff
from hearth_town.masonry import rubble
from kinds import THING
from kit import Shape
from peaks.props import brazier
from peaks_hours import DUSK

from . import broad, props
from .views import on

FLIGHT = broad.Stair(foot=8.5, steps=9, rise=0.143, deep=0.567, half=2.45, worn=1.15)
FRONT = 11.7                             # the cliff's
FOOT, HEAD = ((850, 850), (2750, 850)), 735      # the braziers by its foot; how far aside those at its head show
TALL = 1.20                              # the trail map's brazier


def parapet(y, z):
    """A low wall along the cliff's edge, either side of the stair."""
    s = Shape("stair-parapet", 31)
    for a, b in ((-9.5, -FLIGHT.half - 0.08), (FLIGHT.half + 0.08, 9.5)):
        s.move((0, y, z))
        rubble(s, lambda _: (a, b), 0, 0.20, 0.10, 0.24)
        s.use(stuff.mortar()).box(((a + b) / 2, 0.13, 0.10), (b - a, 0.2, 0.20), 0.004)
        x = a
        while x < b - 0.05:
            w = min(b - x, s.rnd.uniform(0.42, 0.62))
            s.use(stuff.dressed()[s.rnd.randrange(2)]).box((x + w / 2, 0.10, 0.225), (w - 0.012, 0.34, 0.06), 0.014)
            x += w
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def braziers(camera):
    cold = brazier(False, 9)
    for unit, row in FOOT:
        x, y, k = on(camera, unit, row)
        kit.stand(cold, (x, y, 0), 340 * k / TALL, 0, THING)
    y = FRONT + 0.55
    for side in (-1, 1):
        kit.stand(cold, (side * HEAD * y / camera.focal, y, FLIGHT.high - 0.02), 190 * y / camera.focal / TALL, 0, THING)


def build(camera, look_only=False):
    broad.steps(FLIGHT, 32)
    broad.cliff("stair-cliff", FLIGHT, FRONT, (-9.6, 9.6), 2.6, 0.135, 33, ends=0.12)
    parapet(FRONT + 0.42, FLIGHT.high - 0.05)
    braziers(camera)
    trod = lambda x, y, broad_: np.exp(-((x / 2.2) ** 2)) * (0.45 + 0.55 * broad_)
    peaks_ash.ground("stair-ash", 7.0, FRONT + 1.2, trod, 34)
    props.candles(camera, (640, 772, 180, 35), (3015, 776, 165, 36))
    props.grit(camera, 30, (740, 890), 37, lambda x, y: FLIGHT.beside(x, y) > 1.05 or y < FLIGHT.foot - 0.3)
    DUSK.light()
    return camera
