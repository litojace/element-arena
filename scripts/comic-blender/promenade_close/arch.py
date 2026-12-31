"""The west arch's nearest column, the sunglasses stall leaning by it."""
import trailkit  # noqa: F401
from glass_town import stall
from glass_town.stone import pillar

from promenade_hours import GLARE

from .views import foot


def build(camera, look_only=False):
    at, k = foot(536, 895)
    pillar(at, 104 * k, 1660 * k, 8)
    at, k = foot(850, 965)
    stall.stand(stall.stall(), at, 540 * k)
    GLARE.light(1.1)
    return camera
