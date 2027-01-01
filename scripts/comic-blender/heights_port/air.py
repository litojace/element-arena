"""The port's air at dusk; the dock's things stand at half the distance."""
from dataclasses import replace

from heights_hours import AT_DUSK, EVENING

AIR = {name: EVENING.near for name in ("dock", "roof", "crossing", "perch")}
AIR["roof"] = replace(EVENING.near, near=6.0, far=40.0)
SKY = EVENING.sky
SETTLE = {}
HALOS = {"dock": AT_DUSK, "roof": AT_DUSK, "crossing": AT_DUSK}
