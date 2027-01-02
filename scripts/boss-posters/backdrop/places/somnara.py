"""Under Snoozaku: its giant bed above the clouds (raid_cloud_deck), pillows and
the padded headboard behind it, lit by the torn sky and by the moon it is."""
import courtkit  # noqa: F401
from light import Light
from paint import Air
from raid_cloud_deck import court, frame, linen

from . import ground

LIGHT = Light(sun=2.4, sun_colour="#cfdcff", soft=0.20, sky=1.0, sky_colour="#8f95ea", front=0.95, front_colour="#c9b8ee")
SUN = (0.10, -0.80, -0.50)
AIR = Air(haze="#8f8cdc", near=16, far=60, least=0, most=0.30, lift="#06051a", warm="#f4f0ff", pen=1.15,
          sun=(0.03, 0.03, 0.03), shade=(0.01, 0.01, 0.05), rich=1.16, under=0.30)
GRAIN = 0.022


def build(view, coarse):
    ground.lay(court, view["layout"], (-60, 1660, -60, 620), 1.1 * coarse)
    frame.build()
    linen.pillows()
    linen.fold()
    linen.bolsters()


def lamps(view):
    at = view["bosses"][0]
    return {"moon": ((at["at"][0], at["at"][1], -0.2), 2.6, 1500 * view["units"] ** 2, "#ffd48a")}


def sky(across, up):
    """The poster paints its own: the whirl its snore has wound."""
    return None
