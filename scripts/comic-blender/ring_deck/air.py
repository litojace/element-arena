"""The decks' air (coil_hours.py)."""
from coil_hours import STORM
from coil_town import coils
from halos import Halo

SKY = STORM.sky
AIR = {name: STORM.near for name in ("lower", "top", "live", "lever", "coil_live", "coil_still", "cap")}
SETTLE = {}
HALOS = {name: Halo("#cfe2ff", tubes=coils.AIR, moon=None) for name in ("lower", "live", "coil_live")}
