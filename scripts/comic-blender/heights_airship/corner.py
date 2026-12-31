"""The corner of the deck you wake on (heights-rail): the rail rounds off at
the bow, a stay goes up to the balloon, a crate stands ready for a small
sleeper. Numbers, in the painter's metres, from scenery/paint/heights-ship.ts;
its picture's 1150 is the middle of our frame."""
import math

from floating_stones import stone
from heights_hours import EVENING
from skyship import stay

from . import cargo, joinery
from .views import CORNER, DEEP

ACROSS, AWAY, RX, RZ = -3.9, 3.2, 2.7, 2.8
SHIFT = 1800 - 1150  # where its picture begins in the frame


def side(s):
    """-1 to 0 along the side, 0 to 1 round the bow, on past the eye."""
    if s <= 0:
        return ACROSS + 4 * s, (AWAY + RZ) * DEEP
    if s > 1:
        return ACROSS + RX, (AWAY - (s - 1) * 1.6) * DEEP
    a = s * math.pi / 2
    return ACROSS + RX * math.sin(a), (AWAY + RZ * math.cos(a)) * DEEP


def outline(y):
    z = y / DEEP
    return ACROSS - 4, ACROSS + RX * (math.sqrt(max(0.0, 1 - ((z - AWAY) / RZ) ** 2)) if z > AWAY else 1.0)


def build(camera, look_only=False):
    joinery.planks(outline, 2.6 * DEEP, (AWAY + RZ) * DEEP, 0.26 * DEEP, 2.9, 12)
    balusters = [-0.94 + 0.115 * i for i in range(9)] + [0.10 + 0.105 * i for i in range(9)]
    joinery.rail(side, (-1, 2), balusters, (0.06, 0.7))
    cargo.crate(-4.14, 5.3 * DEEP, 0.78, 0.5, 0.42 * DEEP, 3)
    x, y = side(-0.32)
    k = y / CORNER.focal
    stay((CORNER.spot(SHIFT + 14, y)[0], y, CORNER.eye + (CORNER.horizon + 60) * k), (x, y, joinery.UP - 0.02), 0.028)
    cargo.lashing(x, y, joinery.UP)
    stone.cloud_light(0.45)
    EVENING.light()
    return CORNER
