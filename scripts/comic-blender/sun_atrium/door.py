"""The edge of its bronze door, close on the left (sun-atrium-door)."""
import trailkit  # noqa: F401
import kit
from glass_town.bronze_door import bronze, panel
from kinds import THING
from kit import Shape
from promenade.props import gilt

from promenade_hours import ATRIUM_DOOR

from .views import PANEL

AWAY = 3.4
K = AWAY / PANEL.focal
EDGE, RIM = 776, 56                      # where it ends, how wide its gilt edge is
PANELS = ((34, 290), (329, 585), (624, 880))


def build(camera, look_only=False):
    s = Shape("near-door", 2)
    x, z = (lambda u: (u - 1800) * K), (lambda row: PANEL.eye + (PANEL.horizon - row) * K)
    left, right = 180, EDGE - RIM
    s.use(bronze()).box(((x(left) + x(right)) / 2, AWAY + 0.05, z(450)), (x(right) - x(left), 0.10, 1100 * K), 0.004)
    for r0, r1 in PANELS:
        u0, u1 = 352, 692
        panel(s, (x(u0), x(u1)), (z(r1), z(r0)), AWAY, K)
    s.use(gilt()).tube([(x(EDGE - RIM / 2), AWAY + 0.02, z(-90)), (x(EDGE - RIM / 2), AWAY + 0.02, z(990))], RIM / 2 * K, 32)
    s.use(bronze("#7c4f2a"))
    for row in range(-50, 960, 110):
        s.ball((x(EDGE - RIM / 2), AWAY + 0.02 - RIM / 2 * K, z(row)), 9 * K, (1, 0.5, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    ATRIUM_DOOR.light()
    return camera
