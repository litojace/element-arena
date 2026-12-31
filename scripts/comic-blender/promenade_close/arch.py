"""The west arch's nearest column, the sunglasses stall leaning by it."""
import trailkit  # noqa: F401
import kit
import marblework
from glass_town import stall
from glass_town.stone import polished
from kinds import THING
from kit import Shape
from promenade.props import gilt

from promenade_hours import GLARE

from .views import foot


def build(camera, look_only=False):
    at, k = foot(536, 895)
    s, r = Shape("arch-column", 8), 104 * k
    marblework.column(s, 0, 0, 0, r, 1660 * k, polished, flutes=18)
    s.use(gilt()).lathe([(1.08 * r, 0.105), (1.18 * r, 0.125), (1.18 * r, 0.140), (1.06 * r, 0.160)], 48, close=False)
    kit.stand(s.mesh(), at, index=THING)
    at, k = foot(850, 965)
    stall.stand(stall.stall(), at, 540 * k)
    GLARE.light(1.1)
    return camera
