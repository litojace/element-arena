"""The Terrace's air, at dusk and by night."""
from halos import Halo
from kinds import FIRE
from peaks_hours import DUSK, NIGHT

BY_NIGHT = ("night", "alight", "edge")
SKY = DUSK.sky
SKIES = {name: NIGHT.sky for name in ("night_far", *BY_NIGHT)}
SKIED = {"night_far": None}
AIR = {"far": DUSK.far, "night_far": NIGHT.far, "mid": DUSK.near, "pier": DUSK.near} | {name: NIGHT.near for name in BY_NIGHT}
PART = {"fires": ("alight", (FIRE,))}
# Round each fire, from the middle of its flames (deck.FIRES).
HALOS = {"alight": Halo("#ff9a48", 2.6, 0.42, moon=None, spots=((1188, 500, 62), (1800, 496, 48), (2411, 500, 62)))}
SETTLE = {}
