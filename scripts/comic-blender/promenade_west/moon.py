"""The moon of that first night, thin, over the west arch."""
import trailkit  # noqa: F401
import kit
from heights.crescent import crescent
from kinds import LAMP
from kit import Shape, hue

from .views import PANEL

ACROSS, ROW, WIDE, AWAY = 1814, 317, 30, 94


def stand():
    s = Shape("moon").use(hue("#fff3d0", second="#ffe9b0", glow=2.2, mottle=0.03, worn=0, vary=0))
    crescent(s, (0, 0, 0), WIDE * AWAY / PANEL.focal, 0.2, 0.5)
    x, y = PANEL.spot(ACROSS, AWAY)
    kit.stand(s.mesh(), (x, y, PANEL.eye + (504 - ROW) * AWAY / PANEL.focal), index=LAMP)
