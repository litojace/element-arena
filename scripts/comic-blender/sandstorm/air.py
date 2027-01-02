"""The canyon's air at dusk: one haze for near and far, so its sand is one."""
from dataclasses import replace

from peaks_hours import DUSK

SKY = DUSK.sky
_AIR = replace(DUSK.near, near=16.0, far=90.0, least=0.0, most=0.60)
AIR = {"far": _AIR, "mid": replace(_AIR, melt=(566, 600)), "slab": DUSK.near}
SETTLE = {}
