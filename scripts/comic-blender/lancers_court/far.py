"""The Sun Atrium with the Glare coming out of it, on its own lawn
(lancers-court-far)."""
import trailkit  # noqa: F401
import kit
from kinds import GRASS, THING
from kit import Shape, hue
from lantern_yard.lamps import glow
from promenade.atrium import atrium

from promenade_hours import COURT

from .views import ATRIUM, ATRIUM_AWAY, LAWN, PANEL, SIZE


def build(camera, look_only=False):
    s = Shape("far-lawn").use(hue("#8fb868", second="#b4d482", mottle=0.16, grain=18, bump=0.4, worn=0, vary=0))
    s.sheet([[(x, y, LAWN) for x in (-160, 160)] for y in (10, 300)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)
    x, y = PANEL.spot(ATRIUM, ATRIUM_AWAY)
    kit.stand(atrium(True), (x, y, LAWN), SIZE, index=THING)
    glow((x, y - 1.0, LAWN + 0.7), 60, "#fff2cc", 0.3)
    COURT.light(1.1)
    return camera
