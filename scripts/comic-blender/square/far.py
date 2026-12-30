"""Behind the square: mesas either side, and the Coliseum down the road, its
great gate raised, so that one sees through to the sand. `far_shut` is the
same with the gate down."""
import math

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
OPENING, UNDER, FOOT = (2025, 2116), 446, 484
FACE = 17.0  # how far the gate's front is


def raised_gate(land):
    """What shows under the gate: the passage's dark from jamb to jamb, and
    the round-headed way out to the sunlit sand."""
    view = land.camera
    x0, x1 = OPENING
    middle, half, spring = (x0 + x1) / 2, 21, FOOT - 9
    arch = [(middle - half * math.cos(math.pi * i / 16), spring - half * math.sin(math.pi * i / 16)) for i in range(17)]
    shapes = (([(x0, FOOT), (x1, FOOT), (x1, UNDER), (x0, UNDER)], "#38272a", 0.0), ([(middle + half, FOOT), *reversed(arch), (middle - half, FOOT)], "#f0d3a0", 0.002))
    for n, (outline, colour, nearer) in enumerate(shapes):
        away = FACE * SMALL - nearer
        x, y = view.spot(middle, away)
        s = kit.Shape(f"gateway{n}", 1)
        s.use(kit.painted(f"gateway{n}", colour, glow=0.35, worn=0, mottle=0.1))
        s.slab([((unit - middle) * away / view.focal, view.eye + (view.horizon - row) * away / view.focal) for unit, row in outline], 0.0, 0.0005)
        kit.stand(s.mesh(), (x, y, 0), index=THING).visible_shadow = False


def build(camera, look_only=False, also=raised_gate):
    return build_far(PANEL, camera, HORIZON, also)
