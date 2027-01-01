"""The Plaza's south gate from inside, in the evening: its hoop of leaves and
flowers, a lantern burning on each post (plaza-gate)."""
import kit
from kinds import THING
from lantern_yard.lamps import glow
from plaza_hours import EVENING

from . import borrowed
from .views import PANEL

from plaza import arch
from plaza.house import joinery

SPAN, RISE = 70, 112                                   # px: its key in the Plaza
MIDDLE, FOOT = 699, 783                                # across, and the row it stands on (backdrops/plaza-fountain.ts)
AWAY = PANEL.away_at(FOOT)
ACROSS, TALL = 184 * AWAY / PANEL.focal / SPAN * 100, 0.505   # as wide as it was; drawn from lower down, so less tall
LANTERN = 92 / 76                                      # how high the lanterns hang, in the Plaza's units


def lanterns():
    s = kit.Shape("gate-lanterns")
    for side in (-1, 1):
        joinery.lantern(s, side * SPAN / 100, 0.0)
    return kit.stand(s.mesh(), (0, 0.155, LANTERN), (1, 1.3, 1.5), index=THING)


def build(camera, look_only=False):
    at = (*PANEL.spot(MIDDLE, AWAY), 0)
    size = (ACROSS, ACROSS, TALL)
    # (The Plaza's posts stand a little behind the spot.)
    borrowed.move(borrowed.made_by(lambda: arch.arch(f"flower-arch:{SPAN}:{RISE}:false")), at, size)
    for o in borrowed.move(borrowed.made_by(lanterns), (at[0], at[1] - 0.04, 0), size):
        o.visible_shadow = False
    for side in (-1, 1):
        glow((at[0] + side * SPAN / 100 * ACROSS, at[1] - 0.10, LANTERN * TALL), 3.0, "#ffb765", 0.04)
    burning = [m for name, m in kit.MATERIALS.items() if name.startswith("#ffdf96")]
    borrowed.calm(0.7, but=burning)
    EVENING.light()
    return camera
