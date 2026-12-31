"""Old Plum's table: one cup, empty."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from .teaware import by_the_lamp, cup, low_table
from .views import EASELS

E = EASELS["table_plum"]


def build(camera, look_only=False):
    s = Shape("plum-table", 5)
    x, y, z = low_table(s, E, 210, 198, 370, 92, 0.28)
    cup(s, (x + 22 * E.px(), y + 0.10, z), 22 * E.px(), "plum", False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    by_the_lamp(E, 700, 0)
    return E.camera
