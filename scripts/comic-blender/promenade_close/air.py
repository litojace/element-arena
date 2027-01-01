"""The Glare's air, for what is too near for its haze."""
from promenade_hours import GLARE

SKY = GLARE.sky
AIR = {name: GLARE.near for name in ("arch", "counter", "lamp", "photo")}
SETTLE = {}
