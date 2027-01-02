"""The top of his wall under our elbows, close to us (shallows-rim)."""
from lagoon_court import kingdom

from raid_lagoon import molded
from shallows_dusk import dusk

from .views import ABOVE

FAR_ROW, AHEAD, DEEP = 658, 3.0, 2.0


def build(camera, look_only=False):
    _, y, top = ABOVE.ray(1800, FAR_ROW, AHEAD)
    a, b = (kingdom.px(x, y - DEEP / 2) for x in (-2.8, 2.8))
    molded.bank("wall-top", a, b, DEEP * 100, kingdom.high(top), 14, walked=True, step=1.4)
    kingdom.at_sundown("wall-top")
    dusk()
    return camera
