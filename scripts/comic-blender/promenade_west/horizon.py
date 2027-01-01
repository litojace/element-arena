"""What closes the road to the west: the gate, its wall, the hills behind."""
import trailkit  # noqa: F401
from glass_town import west_arch

from . import moon

HILLS = {False: ("#a9698c", "#6f4a80"), True: ("#333e70", "#232c58")}
LAWN = {False: ("#6a5a70", "#80667a"), True: ("#262f52", "#303a60")}


def build(camera, hour):
    west_arch.gate()
    west_arch.hills(HILLS[hour.lit])
    west_arch.lawn(*LAWN[hour.lit])
    if hour.lit:
        moon.stand()
    hour.light()
