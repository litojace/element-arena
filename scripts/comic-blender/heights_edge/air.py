"""The air over the edge: clear above, hazier the farther down one looks."""
from dataclasses import replace

from heights_hours import AT_DUSK, EVENING

AIR = {"edge": replace(EVENING.near, near=22.0, far=90.0), "whirl": EVENING.far, "below": replace(EVENING.far, near=16.0, far=60.0)}
SKY = EVENING.sky
SETTLE = {}
UPRIGHT = ("whirl",)
THIN = {"whirl": 9}
HALOS = {"edge": AT_DUSK}
SOFT_RIM = True
