"""Under it in the Glare, two asleep (shade)."""
from promenade_hours import SHADE

from . import hammock, roofed, stones
from .views import BENCH


def build(camera, look_only=False):
    roofed.stand(False)
    hammock.stand(330, 1010, 392, ("#eed27e", "#fff6e6"))
    hammock.sleeper(696, 466, "#c9a4d8")
    hammock.stand(2590, 3270, 380, ("#e2a3ae", "#fff6e6"))
    hammock.sleeper(2906, 454, "#e5c05e")
    stones.dapples(lambda unit, row: abs(unit - BENCH) < 340 and row < 800)
    SHADE.light()
    return camera
