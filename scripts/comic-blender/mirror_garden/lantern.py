"""A garden lantern of pale stone close to the eye, its own small light lost in
all that light; its foot goes on below the picture (mirror-garden-lantern).
It stands in the garden and on the Dojo's deck."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue

from promenade_hours import GARDEN

from .views import PANEL

AWAY, FOOT, K = 3.0, 940, 1.44               # how near, its foot's row, how large against its plan
ROUND = ((((92, 0), (92, 10), (84, 26), (76, 40), (48, 46)), 8), (((46, 40), (36, 70), (24, 120), (36, 170), (46, 200)), 28),
         (((44, 196), (60, 206), (90, 226), (92, 238), (66, 240)), 8), (((70, 334), (124, 348), (134, 358), (128, 368), (86, 396), (46, 418), (26, 428)), 8),
         (((18, 424), (30, 440), (28, 456), (14, 470), (2, 484)), 20))


def stone(n=0):
    return hue(("#dcd3c0", "#cfc6b6")[n % 2], second="#efe8d8", moss="#8ba35c", mossy=0.22, mottle=0.18, grain=40, bump=0.45, worn=0.5, vary=0)


def build(camera, look_only=False):
    k, s = AWAY / camera.focal, Shape("near-lantern", 2)
    x, y = camera.spot(805, AWAY)
    z = camera.eye - (FOOT - camera.horizon) * k
    k *= K / 1.2
    for i, (profile, sides) in enumerate(ROUND):
        s.move((x, y, z), (0, 0, math.pi / 8))
        s.use(stone(i)).lathe([(r * k, h * k) for r, h in profile], sides, smooth=sides > 8)
    s.use(hue("#ffdb92", second="#fff0c8", glow=0.9, mottle=0.2, worn=0, vary=0)).lathe([(50 * k, 238 * k), (50 * k, 336 * k)], 8, smooth=False)
    s.use(stone(1))
    for i in range(8):
        a = i * math.tau / 8
        s.box((58 * k * math.cos(a), 58 * k * math.sin(a), 287 * k), (15 * k, 15 * k, 98 * k), 2.5 * k, (0, 0, a))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    GARDEN.light()
    return camera
