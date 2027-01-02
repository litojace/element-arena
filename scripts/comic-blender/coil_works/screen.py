"""The big screen on its frame, the shed behind it (coilworks-screen)."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks import palette as P
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow

from . import rig, shed
from .big_screen import GLASS, RIM
from .front import BACK
from .views import PANEL, WALL

AWAY = BACK + 0.35


def build(camera, look_only=False):
    shed.stand()
    unit, row, wide, tall = GLASS
    k = AWAY / PANEL.focal
    up = lambda r: PANEL.eye + (PANEL.horizon - r) * k
    s = Shape("big-screen", 1)
    middle = up(row + tall / 2)
    s.use(P.steel(2)).box((0, AWAY + 0.12, middle), ((wide + 2 * RIM) * k, 0.24, (tall + 2 * RIM) * k), 0.055)
    s.use(hue("#3c477c", second="#66709c", rough=0.2, mottle=0.25, glow=0.12, worn=0, vary=0)).box((0, AWAY - 0.01, middle), (wide * k, 0.04, tall * k), 0.02)
    rig.bars(s, -wide / 2 * k + 0.05, wide * k - 0.10, AWAY - 0.05, up(row + tall), tall * 0.62 * k, rig.music)
    half = (wide / 2 + RIM * 2.4) * k
    for u in (-1, 1):
        rig.post(s, u * half, AWAY - 0.06, 0.1, up(95), 40 * k)
    rig.bar(s, half + 0.32, AWAY - 0.04, up(95), 32 * k)
    for i in range(5):
        rig.lamp(s, (i - 2) / 2 * (wide / 2 + 60) * k, AWAY - 0.12, up(150), 15 * k, ("#a9c9ff", P.BULB)[i % 2])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for x, colour in ((-1.4, "#6f9cff"), (1.4, "#ffc04e")):
        glow((x, AWAY - 1.6, 1.9), 26, colour, 0.5)
    for unit, colour in ((250, "#6f9cff"), (1000, "#6f9cff"), (2600, "#ffc04e"), (3350, "#ffc04e")):
        glow((shed.at(unit) * 0.8, WALL - 4.5, 3.6), 70, colour, 1.2)
    STORM.light()
    return camera
