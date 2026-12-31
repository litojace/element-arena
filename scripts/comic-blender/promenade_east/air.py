"""The Glare's air: the further off, the more of it is light."""
from promenade_hours import GLARE

SKY = GLARE.sky
AIR = {"far": GLARE.far, "wide": GLARE.near}
SETTLE = {}
BLAZE = {"far": (1980, 440, 420, 300, "#fff3c8", 1.0), "wide": (1980, 470, 420, 240, "#fff3c8", 0.85)}
