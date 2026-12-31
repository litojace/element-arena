"""The decks' air (coil_hours.py)."""
from coil_hours import STORM

SKY = STORM.sky
AIR = {name: STORM.near for name in ("lower", "top", "live", "lever", "coil_live", "coil_still", "cap")}
SETTLE = {}
