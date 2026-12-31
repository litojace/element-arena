"""The tea bell at the picture's left, close to us: the corner of a house and
its bracket (shallows-bell-arm), and the bell itself, a picture of its own
because it swings from its hook (backdrops/shallows.ts, `rung`)."""
import math

import trailkit  # noqa: F401
import kit
import things as kinds_of
from kinds import THING
from kit import Shape, hue
from shallows import palette as P
from shallows_late import late

from .views import PANEL

AWAY = 3.0
HOOK = (400, 196)   # where the ring hangs, in the picture's units
U = AWAY / PANEL.focal  # one of the picture's units, here


def at(unit, row, y=AWAY):
    return PANEL.spot(unit, y)[0], y, PANEL.eye - (row - PANEL.horizon) * y / PANEL.focal


def arm(s):
    """Boards, a corner post, a beam out from it on a strut, an iron hook."""
    x0, x1 = at(-300, 0)[0], at(142, 0)[0]
    n = 9
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        s.use(hue("#8fb2d6", second="#b3cce2", wood=True, mottle=0.10, worn=0.3, vary=0)).box((x, AWAY + 0.05, 0.65), ((x1 - x0) / n - 0.004, 0.03, 2.4), 0.005)
    wood = hue("#80502f", second="#4e2d1f", wood=True, grain=26, mottle=0.35, worn=0.08, vary=0)  # darker than the dusk behind it, or it looks like glass
    s.use(wood).box((at(169, 0)[0], AWAY + 0.03, 0.65), (58 * U, 0.075, 2.4), 0.007)
    (bx, _, bz), (ex, _, _) = at(190, 172), at(462, 172)
    s.box(((bx + ex) / 2, AWAY + 0.02, bz), (ex - bx, 0.050, 33 * U), 0.006)
    a, b = at(196, 330, AWAY + 0.02), at(330, 184, AWAY + 0.02)
    mid, long = [(p + q) / 2 for p, q in zip(a, b)], math.dist(a, b)
    s.box(mid, (long, 0.036, 20 * U), 0.005, (0, -math.atan2(b[2] - a[2], b[0] - a[0]), 0))
    s.use(kinds_of.iron())
    x, y, z = at(*HOOK)
    s.tube([(x, y + 0.02, z + 0.010), (x, y + 0.02, z - 0.001), (x + 0.004, y + 0.012, z - 0.007), (x, y - 0.002, z - 0.009), (x - 0.005, y - 0.008, z - 0.003)], 0.0028, 8)


def bell(s):
    """Bronze, a band round its waist, a clapper on a cord with a knot."""
    x, y, z = at(*HOOK)
    down = lambda units: z - units * U
    s.use(kinds_of.iron()).tube([(x + 13 * U * math.sin(a), y, down(13) + 13 * U * math.cos(a)) for a in [i * math.tau / 24 for i in range(25)]], 4 * U, 8)
    s.use(hue("#c98a3c", second="#e0a850", rough=0.35, metal=0.55, mottle=0.12, worn=0.2, vary=0))
    s.lathe([(r * U, down(d)) for r, d in ((78, 150), (75, 140), (62, 122), (52, 96), (49, 66), (44, 46), (32, 32), (14, 25), (4, 24))], 40, (x, y, 0), close=False)
    s.use(hue("#e8bd62", rough=0.3, metal=0.6, worn=0.15, vary=0))
    for r, d in ((52.5, 92), (76, 143)):
        s.lathe([(r * U, down(d + 4)), ((r + 4) * U, down(d)), (r * U, down(d - 4))], 40, (x, y, 0), close=False)
    s.use(kinds_of.iron()).ball((x, y, down(158)), 15 * U, n=3)
    s.use(kinds_of.rope(P.SHELL)).tube([(x, y, down(166)), (x + 2 * U, y, down(196)), (x, y, down(226))], 4.5 * U, 8)
    s.ball((x, y, down(228)), 9 * U, n=2)


def build_one(make):
    def build(camera, look_only=False):
        s = Shape(make.__name__)
        make(s)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        late()
        return camera
    return build
