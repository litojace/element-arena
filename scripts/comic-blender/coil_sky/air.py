"""The skies' air (coil_hours.py). The clouds are layers of their own, and keep
a little of the hue of each storm's light."""
from dataclasses import replace

from coil_hours import CLEAR, EVENING, EVENING_SUN, STORM
from coil_town import coils
from halos import Halo

SKY = STORM.sky
SKIES = {"clear": CLEAR.sky, "evening": EVENING.sky}
SUNS = {"evening": (*EVENING_SUN, 52, "#fff6d4")}
_CLOUD = replace(STORM.far, least=0.0, most=0.0, pen=0.0)
AIR = {
    "ceiling": replace(_CLOUD, sea=("#191c3a", "#2f3459", "#7f86ae")),
    "last_clouds": replace(_CLOUD, sea=("#2b3164", "#535a92", "#a3a6d2")),
    "storm": STORM.far, "town": STORM.far, "town_out": STORM.far, "clear": CLEAR.far, "evening": EVENING.far,
    "bolts": STORM.far, "bolts_near": STORM.far,             # alone: no sky behind them
}
BACKED = {"storm": "ceiling", "town": "ceiling", "town_out": "ceiling", "clear": "last_clouds"}
SKIED = {name: None for name in ("storm", "town", "town_out", "clear", "evening")}
HUED = {"ceiling": 0.40}
SETTLE = {}
UPRIGHT = ("ceiling", "last_clouds")
SOFT_RIM = "inside"
HALOS = {name: Halo("#ffffff", tubes=1.8, moon=None) for name in ("bolts", "bolts_near")}      # each fork lights the air in its own color
HALOS |= {name: Halo("#cfe2ff", tubes=coils.AIR, moon=None) for name in ("town", "town_out")}
