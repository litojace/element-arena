"""The balcony's air at sunrise and by night."""
from heights_hours import NIGHT, SUNRISE

AIR = {"dawn": SUNRISE.near, "hull": SUNRISE.near, "night": NIGHT.near}
SKY = SUNRISE.sky
SETTLE = {}
