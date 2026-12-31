"""The top of the wall under our elbows, close to us (shallows-rim)."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import hue
from shallows import palette as P
from shallows.stonework import ruin

from shallows_dusk import dusk

from .views import ABOVE

FAR_ROW, AHEAD = 658, 3.0
STONE, DEEP = 0.40, 2.0


def build(camera, look_only=False):
    _, y, top = ABOVE.ray(1800, FAR_ROW, AHEAD)
    s = kit.Shape("wall-top", 3)
    mossy = hue(P.RUIN, second=P.RUIN_LIT, moss=P.MOSS, mossy=0.62, mottle=0.18, grain=18, bump=0.5, worn=0.45)
    r, stones = s.rnd, (ruin(0), mossy)
    x = -5.5 * STONE - 0.17
    while x < 6 * STONE:
        wide = STONE * r.uniform(0.86, 1.14)
        s.use(r.choice(stones)).box((x + wide / 2, y - DEEP / 2 + r.uniform(-0.012, 0.012), top - 0.09 + r.uniform(-0.004, 0.004)), (wide - 0.012, DEEP, 0.18), 0.016, (0, 0, r.uniform(-0.006, 0.006)))
        x += wide
    s.use(hue("#5b4a50", worn=0, vary=0)).box((0, y - DEEP / 2 - 0.02, top - 0.12), (12 * STONE, DEEP, 0.10), 0.002)  # no light in the joints
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    dusk()
    return camera
