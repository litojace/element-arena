"""The teahouse's best table, its maple pot and a cup of tea."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from .teaware import by_the_lamp, cup, low_table, teapot
from .views import EASELS

E = EASELS["table"]


def build(camera, look_only=False):
    s = Shape("best-table", 2)
    u = E.px()
    x, y, z = low_table(s, E, 280, 246, 500, 118, 0.36)
    teapot(s, (x - 120 * u, y + 0.19, z), 45 * u, "maple")
    cup(s, (x + 78 * u, y + 0.11, z), 25 * u, "paper")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    by_the_lamp(E, 640, -40)
    return E.camera
