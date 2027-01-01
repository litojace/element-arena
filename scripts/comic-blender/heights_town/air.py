"""The town's air at dusk and at sunrise."""
from heights_hours import AT_DUSK, EVENING, SUNRISE

AIR = {"mid": EVENING.near, "stirrer": EVENING.near, "dawn": SUNRISE.near}
SKY = EVENING.sky
SETTLE = {}
HALOS = {"mid": AT_DUSK}
