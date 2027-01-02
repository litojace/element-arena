"""Behind Crabalot: its sandcastle kingdom (raid_lagoon), the castle's back wall
and towers, the sun behind them on the right."""
import courtkit  # noqa: F401
from light import Light
from paint import Air
from raid_lagoon import beached, castle, court, drawn

from . import ground

LIGHT = Light(sun=2.3, sun_colour="#ffeac4", soft=0.05, sky=0.62, sky_colour="#a9d6f2", front=0.62, front_colour="#ffe6c4")
SUN = (-0.56, -0.20, -0.60)
AIR = Air(haze="#d3ecec", near=16, far=60, least=0, most=0.35, lift="#0a0602", warm="#fff8e6", pen=1.15,
          sun=(0.06, 0.05, 0.01), shade=(0.02, 0.02, 0.045), rich=1.04, under=0.34)
GRAIN = 0.03


def build(view, coarse):
    ground.lay(court, view["layout"], (-500, 2100, -150, 620), 1.3 * coarse)
    castle.build()
    drawn.build() if hasattr(drawn, "build") else None
    beached.build()


def lamps(view):
    return {}


def sky(layer, across, up):
    """The poster paints its own: the morning, and the wave it has called."""
    return None
