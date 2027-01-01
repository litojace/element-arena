"""The Glare's air: the further off, the more of it is light."""
from promenade_hours import GLARE

SKY = GLARE.sky
AIR = {"far": GLARE.far, "wide": GLARE.near}
SETTLE = {}
BLAZE = {"far": (1980, 450, 430, 330, "#fff3c8", 1.0), "wide": (1980, 490, 420, 290, "#fff3c8", 1.0)}
DAZZLE = {"wide": (1980, 440, 190, 150, "#fffaea", 0.96)}  # it melts the doors' own edges, wherever the far layer has slid to
