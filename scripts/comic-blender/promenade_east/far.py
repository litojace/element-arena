"""The washed-out midnight, the Atrium at the road's end with its doors ajar on
the light (promenade-far)."""
import trailkit  # noqa: F401
import kit
from kinds import GRASS, LAMP, THING
from kit import Shape, hue
from promenade.atrium import atrium

from promenade_hours import GLARE

from .views import DOORS

SIZE = 5.2   # its dome's top just inside the picture


def ground(col, second):
    s = Shape("beyond").use(hue(col, second=second, mottle=0.1, worn=0, vary=0))
    y = DOORS[1] - 6
    s.sheet([[(-400, y, -0.1), (400, y, -0.1)], [(-400, 900, -0.1), (400, 900, -0.1)]], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def blaze():
    """The light itself, all the doors' width of it."""
    s = Shape("blaze").use(hue("#fffdf0", glow=4.0, worn=0, vary=0))
    x, y, _ = DOORS
    s.box((x, y - 0.32 * SIZE, 0.50 * SIZE), (0.56 * SIZE, 0.05, 0.64 * SIZE), 0.02)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def build(camera, look_only=False):
    kit.stand(atrium(True), DOORS, SIZE, index=THING)
    ground("#b9c48e", "#dcdcb4")
    blaze()
    GLARE.light(1.5)
    return camera
