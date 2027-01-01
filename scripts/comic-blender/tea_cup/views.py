"""Mystowl's table from straight above (paint/gardens-cup.ts). The camera looks
level, so the table is built lying down and then stood up before it: on the
table x runs right, y up the picture, z toward our eye."""
import math

import trailkit  # noqa: F401
import kit
from panel_camera import PanelCamera

PANEL = PanelCamera(horizon=450.0)
VIEWS = {"panel": PANEL}
AWAY = 4.0
UNIT = AWAY / PANEL.focal
UPRIGHT = (math.pi / 2, 0, 0)


def on(unit, row, z=0.0):
    """A place on the table, from the picture's."""
    return (unit - 1800) * UNIT, (450 - row) * UNIT, z


def out(at):
    """That place in the room the camera is in."""
    x, y, z = at
    return x, AWAY - z, PANEL.eye + y


def lay(shape, index):
    """What was built on the table, stood up before us."""
    o = kit.stand(shape.mesh(), out((0, 0, 0)), index=index)
    o.rotation_euler = UPRIGHT
    return o
