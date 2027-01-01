"""The gilt frame on its stand, in the middle of the road."""
from glass_town import photo_frame

from promenade_hours import GLARE

from .views import foot


def build(camera, look_only=False):
    at, k = foot(1980, 796)
    photo_frame.stand((at[0], at[1] + 115 * k, 0), k)
    GLARE.light(1.1)
    return camera
