"""One of the avenue's lamps, close."""
import kit
from glass_town.street import lamp
from kinds import LAMP

from promenade_hours import GLARE

from .views import foot


def build(camera, look_only=False):
    at, k = foot(2062, 805)
    kit.stand(lamp(True, 1), at, 467 * k, index=LAMP)
    GLARE.light(1.1)
    return camera
