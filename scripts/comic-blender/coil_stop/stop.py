"""Behind the platform (coilworks-stop): the houses across the track, the
west ones lit, the track in its broken stone, and the wire on its poles."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import rows, track
from coil_town.power import WEST
from coil_town.rows import House
from kinds import PAVING, THING
from kit import Shape, hue

from .views import PANEL, RAIL

POLES, FOOT, TOP, REACH = (150, 1130, 2110, 3090), 600, 132, 150
WIRE = 211                    # the row of the wire, halfway between an arm and its sag
FLOORS, ROOFS, WALLS = (2, 1, 2, 1), ("gable", "vault", "flat", "gable", "spool"), ("plum", "slate", "teal", "rust")


def houses():
    for k in range(15):
        yield House(60 + k * 252 + (k % 3) * 14, 598 + (k % 2) * 12, 178 + (k % 4) * 14, FLOORS[k % 4], ROOFS[k % 5], WALLS[k % 4], "west" if k < 7 else "east", 420 + k, ("copper", "patina")[(k // 2) % 2])


def ground():
    s = Shape("yard-ground", 1).use(hue("#4a4a62", second="#5e5f7a", rough=0.5, mottle=0.35, grain=3.0, bump=0.5, worn=0, vary=0))
    far = PANEL.away_at(576)
    s.sheet([[(-40, 9, 0), (40, 9, 0)], [(-40, far, 0), (40, far, 0)]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def wires():
    away = PANEL.away_at(FOOT)
    k = away / PANEL.focal
    s = Shape("stop-wire", 3)
    ends = [track.pole(s, PANEL.spot(u, away)[0], away, (FOOT - TOP) * k, REACH * k, 0.052) for u in POLES]
    ends = [(ends[0][0] - 980 * k, *ends[0][1:]), *ends, (ends[-1][0] + 980 * k, *ends[-1][1:])]
    for a, b in zip(ends, ends[1:]):
        track.wire(s, a, b, 14 * k, 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def across():
    """The houses over the track."""
    for h in houses():
        rows.stand(h, PANEL, WEST)


def build(camera, look_only=False):
    ground()
    across()
    track.lay(-11.5, 11.5, PANEL.away_at(RAIL), 1.6)
    wires()
    STORM.light()
    return camera
