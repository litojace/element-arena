"""The dawn's air (coil_hours.py)."""
from dataclasses import replace

from coil_hours import DAWN

SKY = DAWN.sky
AIR = {"far": DAWN.far, "banks": replace(DAWN.far, least=0.0, most=0.0, pen=0.0), "deck": DAWN.near, "deck_close": DAWN.near}
BACKED = {"far": "banks"}
SETTLE = {}
UPRIGHT = ("banks",)
SOFT_RIM = "inside"
