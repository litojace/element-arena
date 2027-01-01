"""Behind the stall's counter, everybody's sunglasses along it."""
from glass_town import stall

from promenade_hours import GLARE

from .views import PANEL

EDGE, NEAR, WIDE, DEEP = 849, 3.4, 1790, 0.62   # the row its front edge shows on, how far, how wide


def build(camera, look_only=False):
    k = NEAR / PANEL.focal
    x, y = PANEL.spot(1800, NEAR)
    top = PANEL.eye - (EDGE - PANEL.horizon) * k
    stall.stand(stall.counter(WIDE * k, DEEP), (x, y + DEEP / 2, top))
    GLARE.light(1.1)
    return camera
