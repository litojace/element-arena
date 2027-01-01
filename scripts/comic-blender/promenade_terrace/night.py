"""The terrace itself, two of its lamps lit (promenade-night)."""
import trailkit  # noqa: F401
import kit
from glass_town.street import lamp
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow
from nature import hedge
from promenade import palette as P
from promenade.props import cypress

from promenade_hours import TERRACE

from . import rail, roof
from .views import AWAY, K, PANEL, level

POSTS, FOOT, SIZE = (500, 3130), 800, 368          # across, the row they stand on, their size in picture units
TREES = ((120, 400), (760, 455), (2780, 445), (3380, 380))   # across, the row of the top


def garden():
    """Between the roof and the rail."""
    s, far = Shape("garden", 2), AWAY + 0.5
    hedge(s, P.HEDGE, -6.5, 6.5, far, far + 0.7, level(636, far))
    s.use(kit.hue(P.HEDGE[0], worn=0, vary=0)).sheet([[(x, y, -0.01) for x in (-12, 12)] for y in (AWAY + 0.2, AWAY + 6)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, (u, top) in enumerate(TREES):
        away = AWAY + 3.4
        x, y = PANEL.spot(u, away)
        kit.stand(cypress(False, i), (x, y, -0.2), (level(top, away) + 0.2) / 1.28, i, THING)


def lamps():
    away = PANEL.away_at(FOOT)
    k = SIZE * away / PANEL.focal
    for i, u in enumerate(POSTS):
        x, y = PANEL.spot(u, away)
        o = kit.stand(lamp(True, i, 0.75, "#ffc65a"), (x, y, 0), k, index=LAMP)
        o.visible_shadow = False
        glow((x, y, 1.335 * k), 26, "#ffc25e", 0.12)


def build(camera, look_only=False):
    roof.stand()
    garden()
    rail.stand()
    rail.floor()
    lamps()
    TERRACE.light()
    return camera
