"""What the yard and its gate share: where its back stands, the garden's trees
over it, the moon. Each line lies where the game lays the copies and the
lights over it (scenery/gardens-copies.ts, gardens-lights.ts); then the yard."""
import trailkit  # noqa: F401
import kit
from gardens import palette as P
from kinds import THING
from nature import cloud_tree

from gardens_moon import moonlight
from standing import lay_ground

from . import house
from .slate import Slate
from .views import PANEL

FOOT = 628                             # the row the wall's foot shows on, and the step's
AWAY = PANEL.away_at(FOOT)
UNIT = AWAY / PANEL.focal              # one of the picture's units, at the wall
WALL_TOP, SPAN = 442, 480
NEAR = 4.7                             # the floor starts below the frame
TREES = ((160, 330, "cherry"), (560, 260, "evergreen"), (930, 300, "maple"), (2560, 330, "cherry"), (2960, 270, "evergreen"), (3400, 320, "maple"))
TONES = {"cherry": P.CHERRY, "maple": P.MAPLE, "evergreen": P.EVERGREEN}


def beyond(past=1.6):
    """The night garden's trees over the wall, so far past its face."""
    away = AWAY + past
    k = away / PANEL.focal
    for i, (u, tall, kind) in enumerate(TREES):
        mesh = cloud_tree(f"yard-{kind}-{i}", 50 + i, TONES[kind], P.BARK, 1.05, 1.05)
        kit.stand(mesh, ((u - 1800) * k, away, 0), (tall + 126) * k / 1.12, 0.7 * i, index=THING)


def moon(aside=0.30):
    """Calmer than the trail's: the pale floor fills half the picture. Its
    light falls toward us and so far to the right."""
    moonlight(way=(aside, -0.42, -0.86), strong=1.25, sky_strong=0.62)


def court():
    """The yard itself: slate up to the studio's step."""
    lay_ground(PANEL, (NEAR, AWAY + 0.05), Slate(NEAR, AWAY))
    house.build(AWAY)
    beyond(3.0)
    moon(0.0)  # it hangs over the middle
