"""The square's air, in the evening and by night (plaza_hours.py)."""
from dataclasses import replace

from halos import Halo
from kinds import FIRE, LAMP
from plaza_hours import EVENING, NIGHT

SKY = EVENING.sky
SKIES = {name: NIGHT.sky for name in ("night_far", "night", "night_tiers", "night_clouds")}
SKIED = {"far": None, "night_far": None}
BACKED = {"far": "evening_clouds", "night_far": "night_clouds"}
_drift = lambda hour: replace(hour.far, least=0.0, most=0.0, pen=0.0, sea=hour.sky.cloud)
AIR = {"far": EVENING.far, "evening": EVENING.near, "tiers": EVENING.near, "gate": EVENING.near, "pond": EVENING.near, "slide": EVENING.near, "bench": EVENING.near, "evening_clouds": _drift(EVENING),
       "night_far": NIGHT.far, "night": NIGHT.near, "night_tiers": NIGHT.near, "night_clouds": _drift(NIGHT)}
CHANGED = {"pond": "evening", "slide": "evening"}
UPRIGHT = ("evening_clouds", "night_clouds")
SOFT_RIM = True
CLEAR = {"night_far": (FIRE,)}
SETTLE = {}
_LAMPS = Halo("#ffd08a", 2.2, 0.40, moon=None, kinds=(LAMP,))
_GEM = Halo("#9fe4ff", 1.1, 0.34, moon=None, kinds=(), spots=((1800, 284, 36),))
_FAILING = replace(_GEM, colour="#4f86d8", strong=0.10)
HALOS = {"evening": _LAMPS, "gate": Halo("#ffd08a", 1.7, 0.50, moon=None, kinds=(), spots=((516, 518, 20), (884, 518, 20))), "night": Halo("#ffcf88", 2.8, 0.50, moon=None, kinds=(LAMP,)),
         "tiers": _GEM, "night_tiers": _FAILING,
         "night_far": Halo("#ffd9a0", 2.6, 0.40)}
