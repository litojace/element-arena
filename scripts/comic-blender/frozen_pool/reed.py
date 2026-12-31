"""A clump of reed close to us at the picture's left, which the wind moves
(shallows-reed); the frame cuts its foot."""
import trailkit  # noqa: F401
import kit
from kinds import THING

from shallows_dusk import dusk
from shallows_marsh.plants import reeds

ACROSS, AWAY, TALL, FOOT_ROW = 176, 2.2, 900, 985


def build(camera, look_only=False):
    k = AWAY / camera.focal
    x, y = camera.spot(ACROSS, AWAY)
    kit.stand(reeds(0), (x, y, camera.eye - (FOOT_ROW - camera.horizon) * k), TALL * k, 0.2, index=THING)
    dusk()
    return camera
