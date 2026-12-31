"""One of the seedlings close to us, at the picture's left (shallows-pot): the
frame cuts its pot, so what it stands on is never seen."""
import trailkit  # noqa: F401
import kit
from kinds import THING

from shallows_dusk import dusk

from . import plants
from .views import PANEL

ACROSS, AWAY, RIM_ROW, WIDE = 290, 1.96, 752, 300
RIM, RIM_UP = 0.246, 0.404  # half as wide and as high as the pot's rim is, of 1


def build(camera, look_only=False):
    size = WIDE * AWAY / camera.focal / (2 * RIM)
    x, y = camera.spot(ACROSS, AWAY)
    z = camera.eye - (RIM_ROW - camera.horizon) * AWAY / camera.focal - RIM_UP * size
    kit.stand(plants.potted(1), (x, y, z), size, 0.25, index=THING)
    dusk()
    return camera
