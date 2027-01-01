"""The hours over the sea of cloud (heights_hours.py)."""
from heights_hours import AFTER_DARK, AT_DUSK, EVENING, FIRST_LIGHT, NIGHT

_HOURS = {"open": EVENING, "dusk": EVENING, "night": NIGHT, "first_light": FIRST_LIGHT}
AIR = {name: hour.far for name, hour in _HOURS.items()}
SKIES = {name: hour.sky for name, hour in _HOURS.items()}
SKY = EVENING.sky
SKIED = {name: None for name in _HOURS}  # the sky behind all of it
SETTLE = {}
SHINE = {"night": (2240, 700, "#e4e2ff", 0.62)}  # under the moon and the light on the horizon
HALOS = {"night": AFTER_DARK, "first_light": AFTER_DARK, "dusk": AT_DUSK, "open": AT_DUSK}
SOFT_RIM = True
