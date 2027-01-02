"""The kitchen as the cast stands in it: morning from the window and from
behind us, gold from the fire."""
import lamps
import model

from . import hearth, room
from .hearth import OUT
from .views import WALL


def build(camera, look_only=False):
    room.build()
    hearth.build()
    x, y = OUT
    lamps.light((x, y - 0.20, 0.20), 9, "#ff9a3c", 0.10)
    lamps.light((x, y + 0.22, 0.26), 9, "#ff8a30", 0.10)
    lamps.light((room.WINDOW, WALL - 0.5, 1.35), 7, "#fff0cf", 0.30)
    model.sun(way=(0.62, 0.52, -0.60), energy=2.3, colour="#ffe2b0", angle=0.20)
    model.sky(colour="#f6e0cc", strength=0.60)
    return camera
