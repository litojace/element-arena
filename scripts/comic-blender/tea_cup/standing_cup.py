"""Mystowl's cup on its table, the lamp in the tea (gardens-cup)."""
import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape

from . import cup, table
from .views import UNIT, UPRIGHT, lay, on, out

AT = (1800, 452)
SMALLER = 0.87  # its mouth is nearer to us than the boards


def build(camera, look_only=False):
    table.boards()
    unit = UNIT * SMALLER
    x, y, _ = on(*AT)
    s = Shape("cup", 5).move((x, y, 0))
    cup.cup(s, unit)
    lay(s, THING)
    o = kit.stand(cup.in_cup(unit), out((x, y, 0)), index=LITTLE)
    o.rotation_euler = UPRIGHT
    table.lamp_seen((-0.24, 0.20, 1.6), 0.13, 0.20)
    table.light()
    return camera
