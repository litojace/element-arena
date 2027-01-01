"""What stands at the eye's own feet: the south wall's rim (lancers-court-rim),
and the short column somebody can perch on (lancers-court-column)."""
import trailkit  # noqa: F401
import kit
from glass_town.stone import pillar, polished
from kinds import THING
from kit import Shape
from promenade.props import gilt

from .views import PANEL

RIM_TOP, RIM_AWAY = 850, 3.0
COLUMN = dict(at=1800, foot=814, tall=351, r=75)      # one and a half times the comic's, for its grain


def rim():
    k, s = RIM_AWAY / PANEL.focal, Shape("rim", 5)
    z = lambda row: PANEL.eye + (PANEL.horizon - row) * k
    for i in range(-5, 5):
        s.use(polished(i)).box(((i + 0.5) * 450 * k, RIM_AWAY + 0.1, z(890)), (450 * k - 0.004, 0.2, 60 * k), 0.006)
    s.use(polished(2)).box((0, RIM_AWAY + 0.09, z(RIM_TOP + 10)), (4200 * k, 0.22, 20 * k), 0.008)
    s.use(gilt()).box((0, RIM_AWAY - 0.006, z(880)), (4200 * k, 0.03, 9 * k), 0.002)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def column():
    away = PANEL.away_at(COLUMN["foot"])
    k, x = away / PANEL.focal, PANEL.spot(COLUMN["at"], away)[0]
    pillar((x, away, 0), COLUMN["r"] * k, COLUMN["tall"] * k, 6)
