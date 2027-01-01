"""The Magnet Yard's air (coil_hours.py)."""
from coil_hours import EVENING, STORM

SKY = STORM.sky
AIR = {"night": STORM.near, "evening": EVENING.near, "bucket": STORM.near}
SETTLE = {}
