"""Behind the square: mesas either side, and the Coliseum down the road, its
great gate raised, so that one sees through to the sand. `far_shut` is the
same with the gate down."""
import trailkit  # noqa: F401
import kit
from kinds import THING

from far_land import SMALL, Horizon, build_far

from .views import PANEL

HORIZON = Horizon(
    mesas=((150, 27.0, 4.2, 2.2, 3.0), (860, 33.0, 2.0, 1.4, 2.2), (3480, 27.0, 4.0, 2.0, 3.1), (2790, 33.5, 2.2, 1.4, 2.4)),
    amber=((420, 26.7, 1.7), (3230, 26.7, 1.7)),
    coliseum=(2036, 20.0, 0.86),
    clear=((1526, 2546),),
)
# The gateway's lower part, within the box the shut gate is laid over
# (backdrops/square.ts GATE_SHUT): across, and its rows.
OPENING, UNDER, FOOT = (2035, 2105), 447, 483
FACE = 17.0  # how far the gate's front is


def raised_gate(land):
    """What shows under the gate: the passage's dark, the sunlit sand past it."""
    away = FACE * SMALL
    view = land.camera
    s = kit.Shape("gateway", 1)
    x0, x1 = OPENING
    way_out = (x0 + 17, x1 - 17)
    for (a, b), (top, foot), colour, nearer in (((x0, x1), (UNDER, FOOT), "#4a332c", 0.0), (way_out, (UNDER + 9, FOOT), "#f0d3a0", 0.002)):
        at = lambda unit, row: (*view.spot(unit, away - nearer), view.eye + (view.horizon - row) * (away - nearer) / view.focal)
        s.use(kit.painted(f"gateway{colour}", colour, glow=0.35, worn=0, mottle=0.1)).sheet([[at(a, foot), at(b, foot)], [at(a, top), at(b, top)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING).visible_shadow = False


def build(camera, look_only=False, also=raised_gate):
    return build_far(PANEL, camera, HORIZON, also)
