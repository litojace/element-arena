"""The Magnet Yard's air (coil_hours.py)."""
from coil_hours import EVENING, STORM
from coil_town.lamps import GLOW

SKY = STORM.sky
AIR = {"night": STORM.near, "evening": EVENING.near, "bucket": STORM.near}
SETTLE = {}
HALOS = {"night": GLOW, "evening": GLOW}
