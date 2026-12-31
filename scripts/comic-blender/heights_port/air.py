"""The port's air at dusk; the dock's things stand at half the distance."""
from dataclasses import replace

from heights_hours import EVENING

AIR = {name: EVENING.near for name in ("dock", "roof", "crossing", "perch")}
AIR["roof"] = replace(EVENING.near, near=6.0, far=40.0)
SKY = EVENING.sky
SETTLE = {}
