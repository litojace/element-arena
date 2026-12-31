"""The eastern sky at dusk, and the night's."""
from promenade_hours import EAST_DUSK, NIGHT

SKY = EAST_DUSK.sky
SKIES = {"night_far": NIGHT.sky}
SKIED = {"night_far": None}
AIR = {"far": EAST_DUSK.far, "night_far": NIGHT.far, "dusk": EAST_DUSK.near, "night": NIGHT.near}
SETTLE = {}
